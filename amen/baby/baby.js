// Baby Learn: big flash cards with a voice, a tap party and lullabies.
// Built for a baby on a grown-up's lap: a tap anywhere moves on, and leaving needs a 1-second hold
// on the back button, so little hands can't exit by accident. Content lives in cards.js.
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const state = { muted: store.get('baby-muted', false), cat: null, deck: [], i: 0, auto: false, lastTap: 0, autoTimer: 0, partyTimer: 0, taps: 0 };

  /* ================= Sound: chimes, notes and the voice ================= */

  let ctx = null;
  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      // iPhone: play even when the silent switch is on.
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {}
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, dur = 0.3, vol = 0.12, delay = 0, type = 'sine') {
    const a = audio();
    if (!a || state.muted) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  const chime = () => { tone(1318.5, 0.35, 0.08); tone(1568, 0.5, 0.07, 0.09); };
  const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];

  let voice = null;
  function pickVoice() {
    const vs = 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
    voice = vs.find((v) => /^en/i.test(v.lang) && /female|zira|samantha|aria|jenny|karen|moira|tessa/i.test(v.name))
      || vs.find((v) => /^en/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.addEventListener?.('voiceschanged', pickVoice); }

  // Resolves when the voice finishes (or after a safety timeout, since some browsers never say so).
  function speak(text) {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window) || state.muted || !text) return resolve();
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice;
      u.rate = 0.8; u.pitch = 1.15;
      const done = () => { clearTimeout(t); resolve(); };
      const t = setTimeout(done, 2500 + text.length * 140);
      u.onend = done; u.onerror = done;
      speechSynthesis.speak(u);
    });
  }
  const hush = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); };

  /* ================= Launch screen ================= */

  const LOGO_COLORS = ['#ff4d8d', '#ff9f1c', '#ffd60a', '#2fb84f', '#2f9bff', '#8b45e6'];
  function buildMenu() {
    renderCrumbs($('#menuCrumbs'), [{ icon: '🏠', label: 'Home', href: '../../' }, { icon: '👶', label: 'Amen', href: '../' }, { icon: '🧸', label: 'Baby Learn' }]);
    const logo = $('#logo');
    [...'Baby Learn'].forEach((ch, i) => {
      const s = document.createElement('span');
      if (ch === ' ') s.className = 'gap';
      else s.textContent = ch;
      s.style.setProperty('--i', i);
      s.style.setProperty('--c', LOGO_COLORS[i % LOGO_COLORS.length]);
      s.setAttribute('aria-hidden', 'true');
      logo.append(s);
    });
    const floaters = $('#floaters');
    const pics = ['🐮', '⭐', '🎈', '🐥', '🌈', '🍎', '🚗', '🐳', '🌸', '🤖', '🦆', '🍓'];
    pics.forEach((p, i) => {
      const s = document.createElement('span');
      s.textContent = p;
      s.style.left = `${(i * 83) % 100}%`;
      s.style.setProperty('--size', `${40 + (i * 17) % 40}px`);
      s.style.setProperty('--dur', `${12 + (i * 7) % 10}s`);
      s.style.setProperty('--delay', `${-(i * 1.7)}s`);
      floaters.append(s);
    });
    const cats = $('#cats');
    CATEGORIES.forEach((c, i) => {
      const b = document.createElement('button');
      b.className = 'cat';
      b.dataset.cat = c.id;
      b.style.setProperty('--i', i);
      b.style.setProperty('--c', c.color);
      b.innerHTML = '<span class="cat-icon" aria-hidden="true"></span><span class="cat-title"></span>';
      b.querySelector('.cat-icon').textContent = c.icon;
      b.querySelector('.cat-title').textContent = c.title;
      if (c.note) { const n = document.createElement('span'); n.className = 'cat-note'; n.textContent = c.note; b.append(n); }
      b.addEventListener('click', () => {
        audio();
        goBig();
        location.hash = c.id;
      });
      cats.append(b);
    });
  }

  // Full screen and a screen that stays awake, where the device allows it (taps only).
  let wakeLock = null;
  function goBig() {
    const d = document.documentElement;
    if (!document.fullscreenElement && d.requestFullscreen) d.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  }
  async function stayAwake(on) {
    try {
      if (on && !wakeLock && navigator.wakeLock) wakeLock = await navigator.wakeLock.request('screen');
      if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
    } catch (_) { wakeLock = null; }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !$('#stage').hidden) { wakeLock = null; stayAwake(true); }
  });

  /* ================= Stage ================= */

  const stage = $('#stage'), cardEl = $('#card'), party = $('#party'), songsEl = $('#songs'), dotsEl = $('#dots');
  const autoBtn = $('#auto'), muteBtn = $('#mute');

  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function open(cat) {
    state.cat = cat;
    $('#menu').hidden = true;
    stage.hidden = false;
    stage.className = '';
    stage.style.removeProperty('--bg'); stage.style.removeProperty('--fg');
    party.replaceChildren(); songsEl.replaceChildren(); cardEl.replaceChildren(); dotsEl.replaceChildren();
    songsEl.hidden = true;
    setAuto(false);
    autoBtn.hidden = cat.kind === 'songs';
    renderCrumbs($('#stageCrumbs'), [{ icon: '🏠', label: 'Home' }, { icon: '👶', label: 'Amen' }, { icon: '🧸', label: 'Baby Learn' }, { icon: cat.icon, label: cat.title }]);
    document.title = `${cat.title} · Baby Learn`;
    stayAwake(true);

    if (cat.kind === 'party') {
      stage.classList.add('party');
      const hint = document.createElement('div');
      hint.className = 'party-hint';
      hint.textContent = 'Tap tap tap! 🎉';
      party.append(hint);
      speak('Tap tap tap!');
      return;
    }
    if (cat.kind === 'songs') { openSongs(); return; }

    state.deck = cat.kind === 'mix'
      ? shuffle(CATEGORIES.filter((c) => c.cards && !c.kind && c.id !== 'look').flatMap((c) => c.cards)).slice(0, 30)
      : cat.kind === 'peek' ? shuffle(cat.cards) : cat.cards;
    if (state.deck.length <= 30) {
      state.deck.forEach(() => dotsEl.append(document.createElement('i')));
    }
    show(0, 1);
  }

  function close() {
    clearTimeout(state.autoTimer); clearInterval(state.partyTimer);
    state.auto = false; state.cat = null;
    hush(); stopSong(); stayAwake(false);
    stage.hidden = true;
    $('#menu').hidden = false;
    document.title = 'Baby Learn';
  }

  /* ---------- Flash cards ---------- */

  function show(i, dir) {
    const deck = state.deck;
    state.i = (i + deck.length) % deck.length;
    const card = deck[state.i];
    stage.style.setProperty('--bg', card.bg || BRIGHT[state.i % BRIGHT.length]);
    stage.style.setProperty('--fg', card.fg || '#2b2140');

    cardEl.className = 'card';
    cardEl.replaceChildren();
    if (card.big) { cardEl.classList.add('has-big'); cardEl.append(div('big', card.big)); }
    if (card.n) {
      cardEl.classList.add('has-count');
      const count = div('count');
      for (let k = 0; k < card.n; k++) { const s = document.createElement('span'); s.textContent = card.e; s.style.setProperty('--i', k); count.append(s); }
      cardEl.append(count);
    }
    const pic = div('pic');
    if (card.svg) pic.innerHTML = card.svg; else pic.textContent = card.e;
    if (card.quiet) cardEl.classList.add('quiet');
    cardEl.append(pic, div('word', card.w));
    void cardEl.offsetWidth;
    cardEl.classList.add('enter');
    if (dir < 0) cardEl.classList.add('from-left');
    [...dotsEl.children].forEach((d, k) => d.classList.toggle('on', k === state.i));

    const token = {};
    if (state.cat.kind === 'peek') {
      // Peekaboo: the picture hides behind two hands until a tap.
      cardEl.classList.add('peek', 'hidden');
      cardEl.querySelector('.word').textContent = 'Where is it?';
      const cover = div('peek-cover');
      cover.append(div('peek-hand left', '🤚'), div('peek-hand right', '🤚'));
      cardEl.querySelector('.pic').append(cover);
      tone(520, 0.25, 0.07); tone(440, 0.3, 0.07, 0.2);
      state.showing = token;
      clearTimeout(state.autoTimer);
      speak('Where is it?').then(() => {
        if (state.auto && state.showing === token) state.autoTimer = setTimeout(reveal, 1200);
      });
      return;
    }
    if (!card.quiet) chime(); else tone(660, 0.6, 0.05);
    state.showing = token;
    clearTimeout(state.autoTimer);
    speak(card.s).then(() => {
      if (state.auto && state.showing === token) state.autoTimer = setTimeout(() => show(state.i + 1, 1), card.quiet ? 4000 : 2200);
    });
  }
  function reveal() {
    if (!cardEl.classList.contains('hidden')) return;
    const card = state.deck[state.i];
    cardEl.classList.remove('hidden');
    cardEl.classList.add('found');
    cardEl.querySelector('.word').textContent = card.w;
    chime();
    const token = {};
    state.showing = token;
    clearTimeout(state.autoTimer);
    speak(`Peekaboo! ${card.s}`).then(() => {
      if (state.auto && state.showing === token) state.autoTimer = setTimeout(() => show(state.i + 1, 1), 2200);
    });
  }
  function div(cls, text) { const d = document.createElement('div'); d.className = cls; if (text != null) d.textContent = text; return d; }

  /* ---------- Tap party ---------- */

  const PARTY_COLORS = ['#ff4d8d', '#ff9f1c', '#ffd60a', '#2fd36b', '#2f9bff', '#a45bff', '#ff6b6b', '#2ee6d6'];
  const PARTY_NAMES = ['Pink', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple', 'Red', 'Teal'];
  const PARTY_PICS = ['⭐', '🎈', '🐥', '🌸', '💖', '🫧', '🌈', '🦋', '🐠', '🍓'];
  function burst(x, y) {
    const hint = party.querySelector('.party-hint');
    if (hint) hint.remove();
    const k = Math.floor(Math.random() * PARTY_COLORS.length);
    const b = document.createElement('div');
    b.className = 'burst';
    b.style.left = `${x}px`; b.style.top = `${y}px`;
    b.style.setProperty('--c', PARTY_COLORS[k]);
    b.append(div('blob'));
    const em = div('em', PARTY_PICS[Math.floor(Math.random() * PARTY_PICS.length)]);
    b.append(em);
    for (let s = 0; s < 8; s++) {
      const sp = div('spark');
      const a = (s / 8) * Math.PI * 2;
      sp.style.setProperty('--dx', `${Math.cos(a) * 140}px`);
      sp.style.setProperty('--dy', `${Math.sin(a) * 140}px`);
      b.append(sp);
    }
    party.append(b);
    setTimeout(() => b.remove(), 1500);
    while (party.children.length > 24) party.firstChild.remove();
    tone(PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)], 0.6, 0.12, 0, 'triangle');
    if (++state.taps % 4 === 0) speak(PARTY_NAMES[k]);
  }

  /* ---------- Lullabies ---------- */

  let songEl = null;
  function stopSong() { if (songEl) { songEl.pause(); songEl = null; } }
  function openSongs() {
    stage.classList.add('night');
    songsEl.hidden = false;
    const sky = div('sky');
    for (let s = 0; s < 40; s++) {
      const star = document.createElement('i');
      star.style.left = `${Math.random() * 100}%`; star.style.top = `${Math.random() * 100}%`;
      star.style.setProperty('--s', `${3 + Math.random() * 5}px`);
      star.style.setProperty('--d', `${-Math.random() * 3}s`);
      sky.append(star);
    }
    party.append(sky, div('moon', '🌙'));
    const now = div('now-song', 'Pick a song');
    const list = div('song-list');
    for (const [key, song] of Object.entries(SONGS)) {
      const b = document.createElement('button');
      b.className = 'song';
      b.textContent = song.title.split(' / ')[0];
      b.dataset.song = key;
      b.addEventListener('click', () => {
        const again = b.classList.contains('playing');
        stopSong();
        list.querySelectorAll('.song').forEach((x) => x.classList.remove('playing'));
        if (again) { now.textContent = 'Pick a song'; return; }
        songEl = new Audio(MusicBox.renderSong(key, song.calm ? song.bpm : Math.round(song.bpm * 0.8)));
        songEl.loop = true;
        songEl.muted = state.muted;
        songEl.play().catch(() => {});
        b.classList.add('playing');
        now.textContent = `♪ ${b.textContent} ♪`;
      });
      list.append(b);
    }
    songsEl.append(now, list);
  }

  /* ================= Input ================= */

  let down = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.stage-top, .song')) return;
    audio();
    if (!state.cat) return;
    if (state.cat.kind === 'party' || state.cat.kind === 'songs') {
      burst(e.clientX, e.clientY);
      return;
    }
    down = { x: e.clientX, y: e.clientY };
  });
  stage.addEventListener('pointerup', (e) => {
    if (!down || !state.deck.length) return;
    const dx = e.clientX - down.x;
    down = null;
    const now = performance.now();
    if (now - state.lastTap < 650) return; // babies tap fast: one card at a time
    state.lastTap = now;
    if (Math.abs(dx) > 60) show(state.i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    else if (cardEl.classList.contains('hidden')) reveal();
    else show(state.i + 1, 1);
  });
  stage.addEventListener('pointercancel', () => { down = null; });
  stage.addEventListener('contextmenu', (e) => e.preventDefault());

  addEventListener('keydown', (e) => {
    if (stage.hidden) return;
    if (e.key === 'Escape') { location.hash = ''; return; }
    if (!state.deck.length || (state.cat && state.cat.kind && state.cat.kind !== 'mix' && state.cat.kind !== 'peek')) return;
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); if (cardEl.classList.contains('hidden')) reveal(); else show(state.i + 1, 1); }
    if (e.key === 'ArrowLeft') show(state.i - 1, -1);
  });

  // Hold to go back: a ring fills for 0.9 s, then back to the menu. A quick tap shows a hint.
  // Fingers are followed with touch events (preventDefault stops iPad Safari and Guided Access from
  // taking over a long press, which sends pointercancel); mouse and pen use pointer events.
  const back = $('#back');
  let holdTimer = 0, hintTimer = 0;
  const startHold = (e) => {
    e.preventDefault();
    if (holdTimer) return;
    back.classList.remove('hint');
    back.classList.add('holding');
    holdTimer = setTimeout(() => { holdTimer = 0; back.classList.remove('holding'); location.hash = ''; }, 900);
  };
  const release = () => {
    if (!holdTimer) return;
    clearTimeout(holdTimer); holdTimer = 0;
    back.classList.remove('holding');
    back.classList.add('hint');
    clearTimeout(hintTimer); hintTimer = setTimeout(() => back.classList.remove('hint'), 2200);
  };
  back.addEventListener('touchstart', startHold, { passive: false });
  back.addEventListener('touchend', release);
  back.addEventListener('touchcancel', release);
  back.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') startHold(e); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => back.addEventListener(t, (e) => { if (e.pointerType !== 'touch') release(); }));
  back.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') location.hash = ''; });

  function setAuto(on) {
    state.auto = on;
    autoBtn.setAttribute('aria-pressed', String(on));
    autoBtn.textContent = on ? '⏸' : '▶';
    clearTimeout(state.autoTimer); clearInterval(state.partyTimer);
  }
  autoBtn.addEventListener('click', () => {
    setAuto(!state.auto);
    if (!state.auto || !state.cat) return;
    if (state.cat.kind === 'party') {
      state.partyTimer = setInterval(() => burst(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.25 + Math.random() * 0.6)), 1300);
    } else show(state.i + 1, 1);
  });
  function showMute() {
    muteBtn.textContent = state.muted ? '🔇' : '🔊';
    muteBtn.setAttribute('aria-pressed', String(state.muted));
  }
  muteBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    store.set('baby-muted', state.muted);
    if (state.muted) hush();
    if (songEl) songEl.muted = state.muted;
    showMute();
  });

  /* ================= Routes: #animals, #colours ... or the launch screen ================= */

  function route() {
    const cat = CATEGORIES.find((c) => `#${c.id}` === location.hash);
    if (cat) open(cat); else if (state.cat) close();
  }
  addEventListener('hashchange', route);

  buildMenu();
  showMute();
  route();

  window.__baby = { state, CATEGORIES };
  registerServiceWorker('../../sw.js', '../../');
})();
