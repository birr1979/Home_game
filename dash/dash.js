// Dash Robot: play with a Wonder Workshop Dash robot from the browser.
// Talks to Dash over Web Bluetooth (Chrome or Edge on a computer or Android) with the
// reverse-engineered command protocol from the morseapi project. Without a robot,
// everything still plays on screen: the little Dash in the bottom bar copies the lights
// and head, and songs and words come from the device's speaker.
// Content (dances, songs, words, sounds) lives in data.js.
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);

  /* ================= Bluetooth protocol ================= */

  const SERVICE = 'af237777-879d-6186-1f49-deca0e85d9c1';
  const COMMAND_CHAR = 'af230002-879d-6186-1f49-deca0e85d9c1';
  const CMD = {
    drive: 0x02, neck: 0x03, tail: 0x04, yaw: 0x06, pitch: 0x07, eyeBright: 0x08, eye: 0x09,
    leftEar: 0x0B, rightEar: 0x0C, headColor: 0x0D, say: 0x18, move: 0x23,
  };
  const YAW_LIMIT = 53, PITCH_MIN = -5, PITCH_MAX = 10;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // 'SYST' + file name padded to 14 bytes, then 4 trailing bytes.
  function soundPayload(name) {
    const bytes = new Array(14).fill(0);
    ('SYST' + name.toUpperCase()).slice(0, 14).split('').forEach((ch, i) => { bytes[i] = ch.charCodeAt(0); });
    return bytes.concat([0x0B, 0, 0, 0]);
  }

  // Dash's precise move/turn command: it measures its own wheels, so distances and angles are exact.
  // degrees: + is clockwise. eighth: 0x80 forward, 0x81 drive backwards without turning around.
  function movePayload(mm = 0, degrees = 0, seconds = 1, eighth = 0x80) {
    mm = Math.trunc(mm);
    const centirad = Math.trunc(degrees * Math.PI / 180 * 100);
    const sixth = ((mm & 0x3F00) >> 8) | ((centirad & 0x0300) >> 2);
    const ms = Math.trunc(seconds * 1000);
    return [mm & 0xFF, 0, centirad & 0xFF, (ms >> 8) & 0xFF, ms & 0xFF, sixth, centirad < 0 ? 0xC0 : 0, eighth];
  }

  const bot = {
    device: null, char: null, queue: Promise.resolve(), brightness: 0.25,
    get connected() { return !!(this.char && this.device && this.device.gatt.connected); },

    async connect() {
      if (!this.device) {
        this.device = await navigator.bluetooth.requestDevice({
          filters: [{ namePrefix: 'Dash' }, { services: [SERVICE] }],
          optionalServices: [SERVICE],
        });
        this.device.addEventListener('gattserverdisconnected', () => { this.char = null; showConnection(); });
      }
      const server = await this.device.gatt.connect();
      const service = await server.getPrimaryService(SERVICE);
      this.char = await service.getCharacteristic(COMMAND_CHAR);
      this.setBrightness(this.brightness, 0);
      this.lights(state.color);
    },

    // Commands are queued so they reach Dash in order; callers never wait on Bluetooth.
    send(command, payload = []) {
      if (!this.connected) return;
      const data = new Uint8Array([command, ...payload]);
      const char = this.char;
      this.queue = this.queue
        .then(() => (char.writeValueWithoutResponse ? char.writeValueWithoutResponse(data) : char.writeValue(data)))
        .catch((e) => console.warn('Dash command failed', e));
    },

    setBrightness(lights, eye) {
      this.brightness = lights;
      // The eye is the ring of 12 white LEDs on Dash's head; [0, 0] switches every one off.
      this.send(CMD.eye, eye > 0 ? [0x0F, 0xFF] : [0, 0]);
      this.send(CMD.eyeBright, [Math.round(eye * 255)]);
      this.send(CMD.tail, [Math.round(lights * 255)]);
    },
    lights(color) {
      const rgb = COLORS[color].map((c) => Math.round(c * 255 * this.brightness));
      for (const c of [CMD.neck, CMD.leftEar, CMD.rightEar, CMD.headColor]) this.send(c, rgb);
    },
    head(pan, tilt = 0) {
      this.send(CMD.yaw, [Math.round(clamp(pan, -YAW_LIMIT, YAW_LIMIT)) & 0xFF]);
      this.send(CMD.pitch, [Math.round(clamp(tilt, PITCH_MIN, PITCH_MAX)) & 0xFF]);
    },
    move(cm, seconds) {
      const mm = Math.round(cm * 10);
      this.send(CMD.move, movePayload(mm, 0, seconds, mm < 0 ? 0x81 : 0x80));
    },
    turn(degrees, seconds) { this.send(CMD.move, movePayload(0, -degrees, seconds)); }, // our + is left
    sound(name) { this.send(CMD.say, soundPayload(name)); },
    stop() { this.send(CMD.drive, [0, 0, 0]); this.head(0, 0); },
  };

  /* ================= Runs: one thing plays at a time, STOP ends it ================= */

  class Stopped extends Error {}
  let current = null;

  // A robot for one run: every action checks STOP, and waits end early when STOP is pressed.
  function makeRobot(run) {
    const check = () => { if (run.stopped) throw new Stopped(); };
    const wait = (s) => new Promise((resolve, reject) => {
      if (run.stopped) return reject(new Stopped());
      const wake = () => { clearTimeout(t); reject(new Stopped()); };
      const t = setTimeout(() => { run.wakers.delete(wake); resolve(); }, s * 1000);
      run.wakers.add(wake);
    });
    return {
      wait,
      lights(c) { check(); bot.lights(c); mini.lights(c); },
      head(pan, tilt = 0) { check(); bot.head(pan, tilt); mini.head(pan, tilt); },
      async move(cm, s) { check(); bot.move(cm, s); mini.moving(s); await wait(s); },
      async turn(deg, s) { check(); bot.turn(deg, s); mini.turning(deg, s); await wait(s); },
      sound(name) { if (!run.stopped) bot.sound(name); },
      later(s, fn) { const t = setTimeout(fn, s * 1000); run.timers.add(t); },
    };
  }

  function start(label, fn) {
    stopAll();
    const run = { stopped: false, wakers: new Set(), timers: new Set() };
    current = run;
    say(`▶ ${label}`);
    Promise.resolve()
      .then(() => fn(makeRobot(run)))
      .then(() => { if (!run.stopped) say(`✓ ${label} done`); })
      .catch((e) => { if (!(e instanceof Stopped)) { console.error(e); say(`Oops: ${e.message}`); } })
      .finally(() => {
        if (current === run) { current = null; bot.stop(); mini.head(0, 0); }
      });
  }

  function stopAll() {
    if (current) {
      current.stopped = true;
      current.timers.forEach(clearTimeout);
      current.wakers.forEach((w) => w());
      current = null;
    }
    bot.stop();
    mini.head(0, 0);
    stopSong();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }

  /* ================= Moves (same as the Python project's moves.py) ================= */
  // Each move takes (robot, beat) where beat is one beat in seconds. Travelling moves end where they started.

  const MOVES = {
    async hello_wave(r, b) {
      for (let i = 0; i < 2; i++) { r.head(0, 7); await r.wait(b / 2); r.head(0, -3); await r.wait(b / 2); }
      r.head(20, 0); await r.wait(b); r.head(-20, 0); await r.wait(b); r.head(0, 0);
    },
    async twinkle(r, b) {
      const cs = ['blue', 'purple', 'pink', 'cyan'];
      for (let i = 0; i < 4; i++) { r.lights(cs[i]); r.head(i % 2 === 0 ? 25 : -25, 5); await r.wait(b); }
      r.head(0, 0);
    },
    async sway(r, b) { for (const d of [25, -50, 50, -25]) await r.turn(d, b); },
    async look_up(r, b) { for (const pan of [0, 30, -30, 0]) { r.head(pan, 10); await r.wait(b); } r.head(0, 0); },
    async slow_spin(r, b) { await r.turn(360, 4 * b); },
    async bow(r, b) { r.head(0, -5); await r.wait(2 * b); r.head(0, 0); await r.wait(2 * b); },
    async head_bob(r, b) {
      for (let i = 0; i < 4; i++) { r.head(0, 7.5); await r.wait(b / 2); r.head(0, -15); await r.wait(b / 2); }
      r.head(0, 0);
    },
    async forward_back(r, b) { r.lights('blue'); await r.move(25, 2 * b); r.lights('purple'); await r.move(-25, 2 * b); },
    async circle_walk(r, b) {
      for (const c of ['blue', 'purple', 'pink', 'cyan', 'blue', 'purple', 'pink', 'cyan']) {
        r.lights(c); await r.move(10, b / 2); await r.turn(45, b / 2);
      }
    },
    async square_dance(r, b) {
      for (const c of ['cyan', 'blue', 'purple', 'pink']) { r.lights(c); await r.move(20, 1.25 * b); await r.turn(90, 0.75 * b); }
    },
    async diamond(r, b) {
      await r.turn(45, b / 2);
      for (const c of ['pink', 'purple', 'blue', 'cyan']) { r.lights(c); await r.move(20, b); await r.turn(90, 0.75 * b); }
      await r.turn(-45, b / 2);
    },
    async shimmy(r, b) {
      const ds = [20, -40, 40, -40, 40, -40, 40, -20];
      for (let i = 0; i < ds.length; i++) { r.lights(i % 2 ? 'cyan' : 'pink'); await r.turn(ds[i], b / 2); }
    },
    async peekaboo(r, b) {
      r.lights('blue'); r.head(50, -5); await r.wait(2 * b);
      r.lights('pink'); r.head(0, 10); await r.wait(b); r.head(0, 0); await r.wait(b);
    },
    async shake_head(r, b) {
      for (let i = 0; i < 8; i++) { r.head(i % 2 ? -30 : 30, 0); await r.wait(b / 2); }
      r.head(0, 0);
    },
    async rock_a_bye(r, b) { for (let i = 0; i < 2; i++) { await r.move(5, b); await r.move(-5, b); } },
    async waddle(r, b) {
      for (let i = 0; i < 4; i++) {
        const d = i % 2 === 0 ? 15 : -15;
        await r.turn(d, b / 4); await r.move(6, b / 2); await r.turn(-d, b / 4);
      }
      await r.move(-24 * Math.cos(15 * Math.PI / 180), 4 * b);
    },
    async gallop(r, b) {
      for (let i = 0; i < 3; i++) { await r.move(8, b / 2); r.head(0, 8); await r.wait(b / 2); r.head(0, 0); }
      await r.wait(b); await r.move(-24, 2 * b);
    },
    async trunk_swing(r, b) { for (const pan of [40, -40, 40, -40]) { r.head(pan, -5); await r.wait(b); } r.head(0, 0); },
    async choo_choo(r, b) {
      for (let i = 0; i < 4; i++) { r.lights(i % 2 ? 'blue' : 'cyan'); r.head(0, i % 2 ? -3 : 8); await r.move(7.5, b); }
      r.head(0, 0); await r.move(-30, 4 * b);
    },
    async big_circle(r, b) {
      const cs = ['blue', 'cyan', 'green', 'yellow', 'pink', 'purple'];
      for (let i = 0; i < 12; i++) { r.lights(cs[i % 6]); await r.move(12, b / 2); await r.turn(30, b / 2); }
    },
    async happy_spin(r, b) { r.lights('pink'); await r.turn(360, 2 * b); r.lights('cyan'); await r.turn(-360, 2 * b); },
    async yawn_stretch(r, b) {
      r.head(0, 10); await r.wait(2 * b); r.head(0, -5); await r.wait(b); r.head(0, 0); await r.wait(b);
    },
    async nod_yes(r, b) {
      for (let i = 0; i < 4; i++) { r.head(0, 9); await r.wait(b / 2); r.head(0, -3); await r.wait(b / 2); }
      r.head(0, 0);
    },
    async zoom(r, b) {
      r.lights('cyan'); await r.move(30, b); r.lights('orange'); await r.wait(b); r.lights('blue'); await r.move(-30, 2 * b);
    },
    async tiptoe(r, b) {
      for (let i = 0; i < 4; i++) { r.head(i % 2 ? -15 : 15, 8); await r.move(4, b / 2); }
      r.head(0, 0); await r.move(-16, 2 * b);
    },
    async wobble(r, b) {
      for (const d of [10, -20, 20, -20, 20, -20, 20, -10]) { r.head(-d * 2, 3); await r.turn(d, b / 2); }
      r.head(0, 0);
    },
    async stomp(r, b) {
      for (let i = 0; i < 4; i++) { r.head(0, -5); await r.move(6, b / 2); r.head(0, 5); await r.wait(b / 2); }
      r.head(0, 0); await r.move(-24, 2 * b);
    },
    async still() {},
  };

  /* ================= Songs: rendered to a WAV and played on an <audio> element ================= */
  // (Live Web Audio is silent on iPhone, so this follows Pocket Town's approach.)

  const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const NOTE = /^([A-GR])([#b]?)([',]*)(\d*\.?\d*)$/;

  // "C C G2 | R G,.5" -> [[frequency or null for a rest, beats], ...]. Plain letters are the octave from C5.
  function parseNotes(text) {
    return text.split(/\s+/).filter((t) => t && t !== '|').map((t) => {
      const m = NOTE.exec(t);
      if (!m) throw new Error(`bad note ${t}`);
      const [, letter, acc, oct, len] = m;
      const beats = len ? parseFloat(len) : 1;
      if (letter === 'R') return [null, beats];
      let midi = 72 + SEMITONES[letter] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0);
      for (const o of oct) midi += o === "'" ? 12 : -12;
      return [440 * 2 ** ((midi - 69) / 12), beats];
    });
  }
  const songBeats = (key) => parseNotes(SONGS[key].notes).reduce((t, [, b]) => t + b, 0);

  const RATE = 22050;
  const songCache = {};
  let songEl = null;

  // A soft music box: a sine plus a little octave, fading after each note.
  function renderSong(key, bpm) {
    const id = `${key}@${bpm}`;
    if (songCache[id]) return songCache[id];
    const beat = 60 / bpm, notes = parseNotes(SONGS[key].notes);
    const total = notes.reduce((t, [, b]) => t + Math.floor(b * beat * RATE), 0);
    const pcm = new Int16Array(total), fade = Math.floor(0.01 * RATE), vol = 0.25;
    let pos = 0;
    for (const [f, b] of notes) {
      const n = Math.floor(b * beat * RATE);
      if (f) {
        for (let i = 0; i < n; i++) {
          const t = i / RATE;
          const env = Math.exp(-3.5 * t) * Math.min(1, i / 60, (n - i) / fade);
          const s = Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t);
          pcm[pos + i] = Math.round(vol * 32767 * env * s / 1.3);
        }
      }
      pos += n;
    }
    const head = new DataView(new ArrayBuffer(44));
    const str = (o, s) => [...s].forEach((c, i) => head.setUint8(o + i, c.charCodeAt(0)));
    str(0, 'RIFF'); head.setUint32(4, 36 + pcm.byteLength, true); str(8, 'WAVE');
    str(12, 'fmt '); head.setUint32(16, 16, true); head.setUint16(20, 1, true); head.setUint16(22, 1, true);
    head.setUint32(24, RATE, true); head.setUint32(28, RATE * 2, true); head.setUint16(32, 2, true); head.setUint16(34, 16, true);
    str(36, 'data'); head.setUint32(40, pcm.byteLength, true);
    return (songCache[id] = URL.createObjectURL(new Blob([head, pcm], { type: 'audio/wav' })));
  }

  // Called straight from a tap, so phones allow the song to start later in the dance.
  function primeSong(url) {
    stopSong();
    songEl = new Audio(url);
    songEl.muted = true;
    const p = songEl.play();
    const el = songEl;
    if (p) p.then(() => { el.pause(); el.currentTime = 0; el.muted = false; }).catch(() => { el.muted = false; });
    else el.muted = false;
  }
  function playSong() { if (songEl) { songEl.muted = false; songEl.currentTime = 0; songEl.play().catch(() => {}); } }
  function stopSong() { if (songEl) { songEl.pause(); songEl = null; } }

  /* ================= Speech (the device's own voice) ================= */

  let voice = null;
  function pickVoice() {
    const vs = 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
    voice = vs.find((v) => /^en/i.test(v.lang) && /female|zira|samantha|aria|jenny/i.test(v.name))
      || vs.find((v) => /^en/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.addEventListener?.('voiceschanged', pickVoice); }

  // Resolves when the voice finishes (or after a safety timeout, since some browsers never say so).
  function speak(text) {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) return resolve();
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice;
      u.rate = 0.85; u.pitch = 1.1;
      const done = () => { clearTimeout(t); resolve(); };
      const t = setTimeout(done, 2500 + text.length * 130);
      u.onend = done; u.onerror = done;
      speechSynthesis.speak(u);
    });
  }

  /* ================= Dances ================= */

  function songDance(key) {
    const song = SONGS[key], calm = !!song.calm, pool = calm ? CALM_MOVES : LIVELY_MOVES;
    const steps = [{ move: 'hello_wave', color: 'blue', sound: calm ? 'TIRED_YAWN' : 'LETS_GO', beats: 4, lyric: 'Get ready...' }];
    let left = songBeats(key), i = 0;
    while (left >= 4) {
      let [move, beats] = pool[i % pool.length];
      if (beats > left) [move, beats] = ['sway', 4];
      const step = { move, beats, color: SOFT_COLORS[i % SOFT_COLORS.length] };
      if (i === 0) { step.song = key; step.lyric = song.title; }
      steps.push(step);
      left -= beats; i++;
    }
    if (left > 0) steps.push({ move: 'still', beats: left });
    steps.push({ move: 'bow', color: 'pink', sound: calm ? 'KISS' : 'TAH_DAH_01', beats: 4, lyric: 'The end!' });
    return { name: song.title, bpm: song.bpm, brightness: calm ? 0.12 : 0.25, eye_brightness: 0, steps };
  }

  // Steps run on an absolute clock, so the dance stays in time with the song.
  async function perform(r, dance) {
    const beat = 60 / dance.bpm;
    bot.setBrightness(Math.min(dance.brightness ?? 1, state.brightness), 0);
    const t0 = performance.now();
    let planned = 0;
    for (const step of dance.steps) {
      if (step.song) playSong();
      if (step.say) speak(step.say);
      if (step.color) r.lights(step.color);
      if (step.sound) {
        if (step.sound_at) r.later(step.sound_at * beat, () => r.sound(step.sound));
        else r.sound(step.sound);
      }
      if (step.lyric) say(`♪ ${step.lyric}`);
      for (let i = 0; i < (step.repeat || 1); i++) await MOVES[step.move](r, beat);
      if (step.beats) {
        planned += step.beats * beat;
        const left = planned - (performance.now() - t0) / 1000;
        if (left > 0) await r.wait(left);
      } else planned = (performance.now() - t0) / 1000;
    }
    bot.setBrightness(state.brightness, 0);
  }

  function startDance(dance) {
    const song = dance.steps.find((s) => s.song);
    start(dance.name, (r) => perform(r, dance)); // stops the last run (and its song) straight away
    if (song) primeSong(renderSong(song.song, dance.bpm));
  }

  /* ================= The little on-screen Dash ================= */

  const mini = {
    el: $('#miniDash'), headEl: $('#miniHead'), timer: 0,
    lights(c) {
      const [r, g, b] = COLORS[c];
      this.el.style.setProperty('--light', c === 'off' ? '#5d6b80' : `rgb(${110 + 145 * r},${110 + 145 * g},${110 + 145 * b})`);
    },
    head(pan, tilt) { this.headEl.style.transform = `rotate(${-pan / 3}deg) translateY(${-tilt / 2}px)`; },
    // Driving bounces the little Dash; turning also leans it the way it turns.
    moving(s, lean = 0) {
      this.el.style.rotate = `${lean}deg`;
      this.el.classList.add('moving');
      clearTimeout(this.timer);
      this.timer = setTimeout(() => { this.el.classList.remove('moving'); this.el.style.rotate = ''; }, s * 1000);
    },
    turning(deg, s) { this.moving(s, deg > 0 ? -10 : 10); },
  };

  /* ================= State, status and connection ================= */

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const state = {
    color: store.get('dash-color', 'blue'),
    brightness: store.get('dash-brightness', 0.25),
    word: 0,
  };
  bot.brightness = state.brightness;
  mini.lights(state.color);

  const statusEl = $('#status');
  function say(text) { statusEl.textContent = text; }

  const connectBtn = $('#connect'), connText = $('#connText');
  function showConnection(busy = false) {
    connectBtn.classList.toggle('busy', busy);
    connectBtn.classList.toggle('on', bot.connected);
    connText.textContent = busy ? 'Connecting…' : bot.connected ? 'Dash connected' : bot.device ? 'Reconnect Dash' : 'Connect Dash';
  }
  connectBtn.addEventListener('click', async () => {
    if (!navigator.bluetooth) {
      say('Dash needs Chrome or Edge on a computer or Android. Everything else still plays here!');
      return;
    }
    if (bot.connected) { say('Dash is connected. Pick something to play!'); return; }
    showConnection(true);
    try {
      await bot.connect();
      say('Dash is ready! Pick something to play.');
    } catch (e) {
      if (e.name !== 'NotFoundError') say(`Could not connect: ${e.message}. Is Dash on, and the Wonder app closed?`);
      else say('No Dash picked. Press Dash\'s button to wake it, then try again.');
    }
    showConnection();
  });
  $('#stop').addEventListener('click', () => { stopAll(); say('Stopped'); });
  if (!navigator.bluetooth) connText.textContent = 'No Bluetooth here';

  /* ================= Sections and breadcrumbs ================= */

  const PASTELS = ['#c9e4ff', '#ffd6e7', '#d9f5d0', '#fff1c2', '#e6dcff', '#cdf3f1'];
  const WORD_COLORS = ['#c9e4ff', '#ffd6e7', '#d9f5d0', '#fff1c2'];
  const WORD_LIGHTS = ['blue', 'pink', 'green', 'yellow'];
  const SET = 25;

  const SECTIONS = [
    { id: 'dances', icon: '💃', title: 'Dances', blurb: `${DANCES.length} dances with moves, lights and sounds`, color: '#ffd6e7', build: buildDances },
    { id: 'songs', icon: '🎵', title: 'Kids Songs', blurb: 'Dash dances while the song plays', color: '#d9f5d0', build: buildSongs },
    { id: 'words', icon: '🔤', title: 'Sight Words', blurb: '100 words to see, hear and spell', color: '#c9e4ff', build: buildWords },
    { id: 'sounds', icon: '🔊', title: 'Sounds', blurb: 'Animals, giggles and vehicles from Dash', color: '#fff1c2', build: buildSounds },
    { id: 'moves', icon: '⭐', title: 'Moves & Colours', blurb: 'One move or one colour at a time', color: '#e6dcff', build: buildMoves },
  ];

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  function playButton(label, onClick, color, small) {
    const b = el('button', 'play');
    b.textContent = label;
    if (small) b.append(el('small', null, small));
    if (color) b.style.setProperty('--c', color);
    b.addEventListener('click', onClick);
    return b;
  }
  function panel(title, note) {
    const p = el('section', 'panel');
    p.append(el('h2', null, title));
    if (note) p.append(el('p', 'note', note));
    return p;
  }

  function buildMenu(view) {
    const tiles = el('div', 'tiles');
    for (const s of SECTIONS) {
      const a = el('a', 'tile');
      a.href = `#${s.id}`;
      a.style.setProperty('--tile', s.color);
      a.append(el('span', 'tile-art', s.icon), el('span', 'tile-title', s.title), el('span', 'tile-blurb', s.blurb));
      a.firstChild.setAttribute('aria-hidden', 'true');
      tiles.append(a);
    }
    view.append(tiles);
  }

  function buildDances(view) {
    const p = panel('Dances', 'Dash moves within about half a metre, so keep a little space around it.');
    const g = el('div', 'grid');
    g.style.setProperty('--min', '230px');
    DANCES.forEach((d, i) => {
      const b = playButton(d.name, () => startDance(d), PASTELS[i % PASTELS.length], d.description);
      b.classList.add('big');
      g.append(b);
    });
    p.append(g);
    view.append(p);
  }

  function buildSongs(view) {
    const p = panel('Kids Songs');
    p.append(el('p', 'tip', 'The song plays from this device (Dash\'s own speaker can\'t play tunes). Tip: put a little Bluetooth speaker next to Dash!'));
    const g = el('div', 'grid');
    Object.entries(SONGS).forEach(([key, s], i) => {
      const b = playButton(s.title, () => startDance(songDance(key)), PASTELS[i % PASTELS.length], s.calm ? 'calm and sleepy' : null);
      b.classList.add('big');
      g.append(b);
    });
    p.append(g);
    view.append(p);
  }

  function buildWords(view) {
    const p = panel('Sight Words');
    const top = el('div', 'word-top');
    const flash = el('div', 'flash');
    const side = el('div', 'word-side');
    const info = el('div', 'word-info');
    const nav = el('div', 'row');
    nav.append(
      playButton('◀ Back', () => showWord(state.word - 1)),
      playButton('Say again', () => showWord(state.word)),
      playButton('Next ▶', () => showWord(state.word + 1)),
    );
    const sets = el('div', 'sets');
    for (let i = 0; i < SIGHT_WORDS.length / SET; i++) {
      sets.append(playButton(`▶ Words ${i * SET + 1}–${(i + 1) * SET}`, () => playSet(i), WORD_COLORS[i]));
    }
    side.append(info, nav, sets);
    top.append(flash, side);
    p.append(top, el('p', 'note', 'Tap a word: it is said and spelled out loud, and Dash nods along. “Play words” is a hands-free flash-card show.'));

    const grid = el('div', 'grid words');
    const buttons = SIGHT_WORDS.map((w, i) => {
      const b = playButton(w, () => showWord(i), WORD_COLORS[Math.floor(i / SET)]);
      grid.append(b);
      return b;
    });
    p.append(grid);
    view.append(p);

    function card(i) {
      state.word = (i + SIGHT_WORDS.length) % SIGHT_WORDS.length;
      const set = Math.floor(state.word / SET);
      flash.textContent = SIGHT_WORDS[state.word];
      flash.style.setProperty('--c', WORD_COLORS[set]);
      flash.classList.remove('pop'); void flash.offsetWidth; flash.classList.add('pop');
      info.textContent = `Word ${state.word + 1} of ${SIGHT_WORDS.length} · Set ${set + 1}`;
      buttons.forEach((b, n) => b.classList.toggle('current', n === state.word));
      return SIGHT_WORDS[state.word];
    }
    const spoken = (w) => `${w}. ${w.toUpperCase().split('').join(', ')}. ${w}!`;
    async function teach(r, i) {
      const w = card(i);
      r.lights(WORD_LIGHTS[Math.floor(state.word / SET)]);
      await Promise.all([speak(spoken(w)), MOVES.nod_yes(r, 0.4)]);
    }
    function showWord(i) { start(`Word: ${SIGHT_WORDS[(i + 100) % 100]}`, (r) => teach(r, i)); }
    function playSet(n) {
      start(`Words ${n * SET + 1}–${(n + 1) * SET}`, async (r) => {
        for (let i = n * SET; i < (n + 1) * SET; i++) { await teach(r, i); await r.wait(1); }
        r.sound('TAH_DAH_01');
        await speak('Great job!');
        await MOVES.happy_spin(r, 0.67);
      });
    }
    card(state.word);
  }

  function buildSounds(view) {
    const p = panel('Sounds', bot.connected ? 'These play from Dash\'s own speaker.' : 'These play from Dash\'s own speaker, so connect Dash first.');
    SOUND_GROUPS.forEach(([title, items], gi) => {
      p.append(el('h3', null, title));
      const g = el('div', 'grid');
      g.style.setProperty('--min', '130px');
      for (const [label, name] of items) g.append(playButton(label, () => playSound(name), PASTELS[gi % PASTELS.length]));
      p.append(g);
    });
    p.append(el('h3', null, 'Every Dash sound'));
    const row = el('div', 'pick');
    const sel = el('select');
    sel.setAttribute('aria-label', 'Every Dash sound');
    Object.entries(ALL_SOUNDS).sort((a, b) => a[1].localeCompare(b[1])).forEach(([name, label]) => {
      const o = el('option', null, `${label}  (${name})`);
      o.value = name;
      sel.append(o);
    });
    row.append(sel, playButton('Play', () => playSound(sel.value), '#d9f5d0'));
    p.append(row);
    view.append(p);
  }
  function playSound(name) {
    if (!bot.connected) { say('Connect Dash to hear its sounds.'); return; }
    bot.sound(name);
    say(`♪ ${ALL_SOUNDS[name] || name}`);
  }

  function buildMoves(view) {
    const p = panel('Moves & Colours');
    const g = el('div', 'grid');
    g.style.setProperty('--min', '150px');
    for (const [label, name] of BABY_MOVES) {
      g.append(playButton(label, () => start(label, (r) => { r.lights(state.color); return MOVES[name](r, 60 / 90); }), '#cdf3f1'));
    }
    p.append(g, el('h3', null, 'Colours'));
    const sw = el('div', 'swatches');
    const swatches = Object.keys(COLORS).map((name) => {
      const [r, gg, b] = COLORS[name];
      const s = el('button', 'swatch', name);
      s.style.setProperty('--c', name === 'off' ? '#d6d2df' : `rgb(${160 + 95 * r},${160 + 95 * gg},${160 + 95 * b})`);
      s.classList.toggle('chosen', name === state.color);
      s.addEventListener('click', () => {
        state.color = name; store.set('dash-color', name);
        swatches.forEach((x) => x.classList.toggle('chosen', x === s));
        bot.lights(name); mini.lights(name);
      });
      sw.append(s);
      return s;
    });
    p.append(sw, el('h3', null, 'Light brightness'));
    const slider = el('label', 'slider');
    const range = el('input');
    Object.assign(range, { type: 'range', min: 5, max: 60, value: Math.round(state.brightness * 100) });
    const val = el('span', null, `${range.value}`);
    range.addEventListener('input', () => {
      val.textContent = range.value;
      state.brightness = range.value / 100; store.set('dash-brightness', state.brightness);
      bot.setBrightness(state.brightness, 0); bot.lights(state.color);
    });
    slider.append('🔅', range, val);
    p.append(slider, el('p', 'note', 'The bright white eye light always stays off.'));
    view.append(p);
  }

  const crumbs = $('#crumbs'), view = $('#view');
  function route() {
    const section = SECTIONS.find((s) => `#${s.id}` === location.hash);
    const trail = [{ icon: '🏠', label: 'Home', href: '../' }, { icon: '🤖', label: 'Dash Robot', href: '#' }];
    if (section) trail.push({ icon: section.icon, label: section.title });
    renderCrumbs(crumbs, trail);
    view.replaceChildren();
    (section ? section.build : buildMenu)(view);
    document.title = section ? `${section.title} · Dash Robot` : 'Dash Robot';
    scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  route();
  showConnection();

  // For the test script: the pieces that must match the Python project byte for byte.
  window.__dash = { soundPayload, movePayload, parseNotes, songBeats, songDance, MOVES, renderSong };

  registerServiceWorker('../sw.js', '../');
})();
