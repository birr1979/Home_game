// Star Quest: games for big kids (about 8-10) that practise focus. Every game is short and gives
// stars straight away. Jump Quest (jump.js) is the adventure; Brain Gym trains self-control,
// memory and attention; Calm & Focus has a breathing guide and a homework timer.
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(`quest-${k}`); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(`quest-${k}`, JSON.stringify(v)); } catch (_) {} },
  };
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  /* ================= Sound ================= */

  let ctx = null, muted = store.get('muted', false);
  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {}
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, dur = 0.18, vol = 0.1, delay = 0, type = 'sine', slide) {
    const a = audio();
    if (!a || muted) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  const SFX = {
    jump: () => tone(420, 0.16, 0.08, 0, 'square', 760),
    gem: () => { tone(1318, 0.1, 0.07); tone(1760, 0.16, 0.07, 0.07); },
    stomp: () => tone(300, 0.15, 0.1, 0, 'triangle', 120),
    boing: () => tone(200, 0.35, 0.1, 0, 'sine', 900),
    bump: () => tone(160, 0.08, 0.08, 0, 'square'),
    ouch: () => tone(300, 0.3, 0.09, 0, 'sawtooth', 110),
    check: () => [660, 880, 1100].forEach((f, i) => tone(f, 0.15, 0.08, i * 0.08)),
    right: () => [784, 988, 1175].forEach((f, i) => tone(f, 0.18, 0.09, i * 0.09)),
    wrong: () => tone(220, 0.25, 0.08, 0, 'triangle', 180),
    win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.25, 0.09, i * 0.11)),
    start: () => [392, 523, 659].forEach((f, i) => tone(f, 0.14, 0.08, i * 0.08)),
    pick: () => tone(880, 0.08, 0.07),
    tick: () => tone(1000, 0.04, 0.04),
  };
  const sfx = (name) => SFX[name] && SFX[name]();
  addEventListener('pointerdown', audio, { capture: true });

  function speak(text) {
    if (muted || !('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.9;
    speechSynthesis.speak(u);
  }

  /* ================= Stars and badges ================= */

  const BADGES = [[5, '🥉', 'Bronze Star'], [15, '🥈', 'Silver Star'], [30, '🥇', 'Gold Star'], [60, '🏆', 'Super Star'], [100, '👑', 'Star Queen']];
  const dayStr = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => dayStr(new Date());
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayStr(d); };
  function stars() { return store.get('stars', 0); }
  function starsToday() { const d = store.get('today', {}); return d.date === today() ? d.n : 0; }
  function award(n, why) {
    if (n <= 0) return;
    store.set('stars', stars() + n);
    store.set('today', { date: today(), n: starsToday() + n });
    showStars();
    toast(`+${n} ⭐  ${why}`);
    const before = stars() - n;
    const badge = BADGES.find(([need]) => before < need && stars() >= need);
    if (badge) setTimeout(() => { toast(`${badge[1]} New badge: ${badge[2]}!`, 3500); sfx('win'); }, 1400);
    missionDone(currentGame);
  }

  /* ================= Daily Mission: 3 games a day, a bonus and a streak ================= */

  let currentGame = null;
  function missionGames() {
    // Same three games all day: one reading game, one Brain Gym game, and one more for fun.
    const seed = [...today()].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const by = (group) => GAMES.filter((g) => g.group === group).map((g) => g.id);
    const reading = by('Reading'), brain = by('Brain Gym');
    const first = reading[seed % reading.length], second = brain[(seed >> 3) % brain.length];
    const extra = ['jump', 'times', 'breathe', ...reading].filter((id) => id !== first);
    return [first, second, extra[(seed >> 6) % extra.length]];
  }
  function mission() {
    const m = store.get('mission', {});
    return m.date === today() ? m : { date: today(), done: [], complete: false };
  }
  function streak() {
    const s = store.get('streak', { last: '', n: 0 });
    return s.last === today() || s.last === yesterday() ? s : { last: s.last, n: 0 };
  }
  function missionDone(id) {
    const m = mission();
    if (!id || m.complete || !missionGames().includes(id) || m.done.includes(id)) return;
    m.done.push(id);
    if (m.done.length === 3) {
      m.complete = true;
      const st = streak(), n = st.last === today() ? st.n : st.n + 1;
      store.set('streak', { last: today(), n });
      store.set('mission', m);
      setTimeout(() => { award(3, `Mission complete! 🔥 ${n}-day streak`); sfx('win'); }, 2400);
      return;
    }
    store.set('mission', m);
  }
  function showStars() { $('#stars').textContent = `⭐ ${stars()}`; }
  let toastTimer = 0;
  function toast(text, ms = 2200) {
    const t = $('#toast');
    t.textContent = text; t.hidden = false;
    t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, ms);
  }

  /* ================= Games ================= */

  const GAMES = [
    { id: 'jump', group: 'Adventure', icon: '🏃‍♀️', title: 'Jump Quest', skill: 'Maths · spelling · science', color: '#ffd166', blurb: 'Run, jump and answer questions to open the gates', start: startJump, wide: true },
    ...Reading.create({ el, sfx, award, store, speak, rand, shuffle }),
    ...Maths.create({ el, sfx, award, store, speak, rand, shuffle }),
    { id: 'stopgo', group: 'Brain Gym', icon: '🛑', title: 'Stop & Go', skill: 'Self-control', color: '#ff8fa3', blurb: 'Tap the stars, freeze for the stop signs', start: startStopGo },
    { id: 'memory', group: 'Brain Gym', icon: '🎵', title: 'Memory Lights', skill: 'Working memory', color: '#9ad9ff', blurb: 'Watch the lights, then copy the pattern', start: startMemory },
    { id: 'findit', group: 'Brain Gym', icon: '🔍', title: 'Find It', skill: 'Focus and looking', color: '#a7f0b5', blurb: 'Spot the one that is different', start: startFindIt },
    { id: 'robot', group: 'Code', icon: '🤖', title: 'Robot Path', skill: 'Coding', color: '#c9b8ff', blurb: 'Program the robot, step by step, to reach the star', start: (view) => Coder.mount(view, { theme: 'robot', levels: Coder.ROBOT_LEVELS, store, sfx, award, prefix: 'robot' }) },
    { id: 'breathe', group: 'Calm & Focus', icon: '🫧', title: 'Calm Breath', skill: 'Calm down', color: '#c9b8ff', blurb: 'Breathe with the bubble for one minute', start: startBreathe },
    { id: 'timer', group: 'Calm & Focus', icon: '⏱️', title: 'Focus Timer', skill: 'Homework sprints', color: '#ffc59e', blurb: 'Work for a short time, then a movement break', start: startTimer },
  ];

  function buildMenu(view) {
    const head = el('div', 'quest-head');
    head.innerHTML = '<h1 class="logo">Star <span>Quest</span></h1>';
    const n = stars(), next = BADGES.find(([need]) => n < need), have = BADGES.filter(([need]) => n >= need);
    const status = el('div', 'quest-status');
    status.innerHTML = `<div class="badges">${have.map(([, b, name]) => `<span title="${name}">${b}</span>`).join('') || '<span class="none">No badges yet</span>'}</div>`
      + `<div class="next">${next ? `${next[0] - n} more ⭐ for ${next[1]} ${next[2]}` : 'You have every badge! 👑'}</div>`
      + `<div class="bar"><i style="width:${next ? Math.round((n / next[0]) * 100) : 100}%"></i></div>`
      + `<div class="today">Today: ⭐ ${starsToday()}</div>`;
    head.append(status);
    view.append(head);

    const m = mission(), st = streak(), ids = missionGames();
    const card = el('section', `mission${m.complete ? ' complete' : ''}`);
    card.innerHTML = `<div class="m-head"><b>🎯 Today's Mission</b><span class="m-streak">${st.n ? `🔥 ${st.n} day${st.n === 1 ? '' : 's'} in a row` : '🔥 Start a streak today!'}</span></div>
      <div class="m-list">${ids.map((id) => {
        const g = GAMES.find((x) => x.id === id), done = m.done.includes(id);
        return `<a class="m-item${done ? ' done' : ''}" href="#${id}" data-mission="${id}" style="--c:${g.color}"><span class="m-icon">${done ? '✅' : g.icon}</span><span>${g.title}</span></a>`;
      }).join('')}</div>
      <p class="m-note">${m.complete ? 'Mission complete! Come back tomorrow to keep your streak. 🌟' : `Play all 3 today for a bonus +3 ⭐ (${m.done.length} / 3 done)`}</p>`;
    view.append(card);

    for (const group of ['Adventure', 'Reading', 'Maths', 'Brain Gym', 'Code', 'Calm & Focus']) {
      view.append(el('h2', 'group-title', group));
      const grid = el('div', 'quest-grid');
      for (const g of GAMES.filter((x) => x.group === group)) {
        const a = el('a', `quest-tile${g.wide ? ' wide' : ''}`);
        a.href = `#${g.id}`;
        a.dataset.game = g.id;
        a.style.setProperty('--c', g.color);
        a.append(el('span', 'qt-icon', g.icon), el('span', 'qt-title', g.title), el('span', 'qt-skill', g.skill), el('span', 'qt-blurb', g.blurb));
        if (timed(g)) {
          const t = PlayTime.label(timeKey(g));
          if (t) a.append(el('span', 'pt-time', t));
          if (PlayTime.locked(timeKey(g))) a.classList.add('pt-locked');
        }
        a.firstChild.setAttribute('aria-hidden', 'true');
        grid.append(a);
      }
      view.append(grid);
    }
    view.append(el('p', 'grown-ups', 'For grown-ups: each game takes 1 to 3 minutes and gives stars straight away. '
      + 'Reading games (about grade 4) build reading speed, word meaning and understanding: Story Time shows words per minute, but understanding comes first. '
      + 'Brain Gym practises self-control, working memory and focused attention; the Focus Timer breaks homework into short sprints with movement breaks. '
      + 'These are practice games, not a treatment. For attention worries, her doctor and school can help most.'));
  }

  /* ---------- Jump Quest ---------- */

  function startJump(view) {
    view.classList.add('full');
    return JumpQuest.mount(view, { store, sfx, award });
  }

  /* ---------- Stop & Go (self-control: respond to stars, hold back for stop signs) ---------- */

  function startStopGo(view) {
    const box = el('div', 'game-card');
    view.append(box);
    let timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    function intro() {
      box.innerHTML = `<h2>Stop & Go 🛑</h2>
        <div class="rules"><div><span class="big-icon">⭐</span><b>Star?</b> Tap fast!</div><div><span class="big-icon">🛑</span><b>Stop sign?</b> Freeze! Don't tap.</div></div>
        <p class="note">30 turns, about one minute. It gets faster when you do well.</p>
        <button class="go-btn">Start ▶</button>`;
      box.querySelector('.go-btn').addEventListener('click', play);
    }
    function play() {
      const TURNS = 30;
      let turn = 0, hits = 0, misses = 0, holds = 0, slips = 0, speed = 1050, current = null, answered = false;
      box.innerHTML = `<div class="sg-top"><span class="sg-turn"></span><span class="sg-score"></span></div>
        <button class="sg-pad" aria-label="Tap"><span class="sg-item"></span></button><p class="sg-msg">Get ready…</p>`;
      const pad = box.querySelector('.sg-pad'), item = box.querySelector('.sg-item'), msg = box.querySelector('.sg-msg');
      const turnEl = box.querySelector('.sg-turn'), scoreEl = box.querySelector('.sg-score');
      const score = () => { scoreEl.textContent = `⭐ ${hits}  🛑 ${holds}`; };
      score();
      pad.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!current || answered) return;
        answered = true;
        if (current === 'go') { hits++; sfx('gem'); pad.className = 'sg-pad good'; msg.textContent = 'Nice!'; speed = Math.max(650, speed - 20); }
        else { slips++; sfx('wrong'); pad.className = 'sg-pad oops'; msg.textContent = 'Oops, that was a stop sign. Freeze next time!'; speed = Math.min(1150, speed + 60); }
        score();
      });
      function next() {
        if (current === 'go' && !answered) { misses++; msg.textContent = 'Too slow, that\'s OK!'; }
        if (current === 'stop' && !answered) { holds++; sfx('check'); msg.textContent = 'Great freeze! 🧊'; }
        score();
        current = null; item.textContent = ''; pad.className = 'sg-pad';
        if (turn >= TURNS) return done();
        turn++;
        turnEl.textContent = `Turn ${turn} / ${TURNS}`;
        later(() => {
          current = Math.random() < 0.28 ? 'stop' : 'go';
          answered = false;
          item.textContent = current === 'go' ? '⭐' : '🛑';
          item.className = 'sg-item show';
          later(next, speed);
        }, 350 + rand(0, 500));
      }
      function done() {
        const stops = holds + slips, accuracy = (hits + holds) / TURNS;
        const got = accuracy >= 0.9 ? 3 : accuracy >= 0.75 ? 2 : 1;
        award(got, 'Stop & Go');
        sfx('win');
        box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2>
          <p class="result">Stars tapped: <b>${hits}</b> of ${TURNS - stops}<br>Freezes held: <b>${holds}</b> of ${stops}</p>
          <p class="note">${slips === 0 ? 'Perfect self-control! 🧊' : 'Holding back is the hardest part. You\'re training it!'}</p>
          <button class="go-btn">Play again ↻</button>`;
        const best = store.get('stopgo-best', 0);
        if (hits + holds > best) store.set('stopgo-best', hits + holds);
        box.querySelector('.go-btn').addEventListener('click', play);
      }
      later(next, 800);
    }
    intro();
    return () => timers.forEach(clearTimeout);
  }

  /* ---------- Memory Lights (working memory: copy a growing pattern) ---------- */

  function startMemory(view) {
    const box = el('div', 'game-card');
    view.append(box);
    const PADS = [['#ff5d73', 523], ['#2f9bff', 659], ['#ffd23f', 784], ['#2fd36b', 1046]];
    let timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const best = () => store.get('memory-best', 0);
    function intro() {
      box.innerHTML = `<h2>Memory Lights 🎵</h2><p class="note">Watch the lights, then tap them in the same order. Each round adds one more.</p>
        <p class="note">Best: <b>${best()}</b></p><button class="go-btn">Start ▶</button>`;
      box.querySelector('.go-btn').addEventListener('click', play);
    }
    function play() {
      const seq = [];
      let pos = 0, listening = false;
      box.innerHTML = `<div class="sg-top"><span class="ml-round"></span><span class="ml-msg">Watch…</span></div>
        <div class="ml-pads">${PADS.map(([c], i) => `<button class="ml-pad" data-i="${i}" style="--c:${c}" aria-label="Light ${i + 1}"></button>`).join('')}</div>`;
      const pads = [...box.querySelectorAll('.ml-pad')], msg = box.querySelector('.ml-msg'), roundEl = box.querySelector('.ml-round');
      const flash = (i, ms = 420) => { pads[i].classList.add('lit'); tone(PADS[i][1], ms / 1000, 0.12); later(() => pads[i].classList.remove('lit'), ms); };
      function round() {
        seq.push(rand(0, 3));
        roundEl.textContent = `Pattern: ${seq.length}`;
        msg.textContent = 'Watch…'; listening = false; pos = 0;
        const gap = Math.max(380, 650 - seq.length * 25);
        seq.forEach((i, k) => later(() => flash(i, gap - 120), 700 + k * gap));
        later(() => { listening = true; msg.textContent = 'Your turn!'; }, 700 + seq.length * gap);
      }
      pads.forEach((p, i) => p.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!listening) return;
        flash(i, 250);
        if (i !== seq[pos]) { listening = false; return later(() => done(seq.length - 1), 500); }
        pos++;
        if (pos === seq.length) { listening = false; msg.textContent = 'Yes! 🎉'; sfx('right'); later(round, 900); }
      }));
      function done(len) {
        sfx('wrong');
        const got = len >= 9 ? 3 : len >= 6 ? 2 : len >= 3 ? 1 : 0;
        if (got) award(got, 'Memory Lights');
        if (len > best()) store.set('memory-best', len);
        box.innerHTML = `<h2>${got ? '⭐'.repeat(got) : '💪'}</h2><p class="result">You remembered <b>${len}</b> in a row!</p>
          <p class="note">${got ? 'Great memory!' : 'Remember 3 in a row for a star.'} Best: ${best()}</p><button class="go-btn">Play again ↻</button>`;
        box.querySelector('.go-btn').addEventListener('click', play);
      }
      round();
    }
    intro();
    return () => timers.forEach(clearTimeout);
  }

  /* ---------- Find It (selective attention: spot the odd one out) ---------- */

  const LOOKALIKES = [['🐶', '🐱'], ['🍎', '🍅'], ['🐟', '🐠'], ['⭐', '🌟'], ['🌸', '🌺'], ['😀', '😃'], ['🍊', '🍑'],
    ['🐻', '🐼'], ['🍪', '🍩'], ['🌙', '🌛'], ['🐸', '🐢'], ['💙', '💜'], ['🚗', '🚕'], ['🦋', '🐝'], ['🍓', '🍒'], ['🎈', '🎀']];
  function startFindIt(view) {
    const box = el('div', 'game-card');
    view.append(box);
    let timers = [];
    function intro() {
      box.innerHTML = `<h2>Find It 🔍</h2><p class="note">One picture is different from all the others. Find it as fast as you can! 10 rounds, and they get bigger.</p>
        <button class="go-btn">Start ▶</button>`;
      box.querySelector('.go-btn').addEventListener('click', play);
    }
    function play() {
      let r = 0, wrong = 0;
      const t0 = performance.now();
      box.innerHTML = '<div class="sg-top"><span class="fi-round"></span><span class="fi-msg">Find the different one!</span></div><div class="fi-grid"></div>';
      const grid = box.querySelector('.fi-grid');
      function round() {
        r++;
        box.querySelector('.fi-round').textContent = `Round ${r} / 10`;
        const size = Math.min(7, 3 + Math.floor(r / 2)), n = size * size;
        let [same, odd] = LOOKALIKES[rand(0, LOOKALIKES.length - 1)];
        if (Math.random() < 0.5) [same, odd] = [odd, same];
        const at = rand(0, n - 1);
        grid.style.setProperty('--n', size);
        grid.replaceChildren();
        for (let i = 0; i < n; i++) {
          const b = el('button', 'fi-cell', i === at ? odd : same);
          b.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            if (i === at) {
              b.classList.add('found'); sfx('gem');
              timers.push(setTimeout(() => (r >= 10 ? done() : round()), 350));
            } else { wrong++; b.classList.add('nope'); sfx('wrong'); }
          });
          grid.append(b);
        }
      }
      function done() {
        const secs = Math.round((performance.now() - t0) / 1000);
        const got = secs <= 40 && wrong <= 1 ? 3 : secs <= 70 && wrong <= 4 ? 2 : 1;
        award(got, 'Find It');
        sfx('win');
        const best = store.get('findit-best', 0);
        if (!best || secs < best) store.set('findit-best', secs);
        box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2><p class="result">10 rounds in <b>${secs} s</b> with <b>${wrong}</b> wrong taps.</p>
          <p class="note">Best time: ${store.get('findit-best', secs)} s. Careful looking beats fast guessing!</p><button class="go-btn">Play again ↻</button>`;
        box.querySelector('.go-btn').addEventListener('click', play);
      }
      round();
    }
    intro();
    return () => timers.forEach(clearTimeout);
  }

  /* ---------- Calm Breath (box breathing: in 4, hold 4, out 4, hold 4) ---------- */

  function startBreathe(view) {
    const box = el('div', 'game-card calm');
    view.append(box);
    let timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    function intro() {
      box.innerHTML = `<h2>Calm Breath 🫧</h2><p class="note">Breathe with the bubble: in while it grows, hold, out while it shrinks, hold. Four slow rounds, about one minute.</p>
        <p class="note">Good before homework, or when feelings get big.</p><button class="go-btn">Start ▶</button>`;
      box.querySelector('.go-btn').addEventListener('click', play);
    }
    function play() {
      box.innerHTML = '<div class="br-wrap"><div class="br-bubble"><span class="br-word"></span><span class="br-count"></span></div></div><p class="br-round note"></p>';
      const bubble = box.querySelector('.br-bubble'), word = box.querySelector('.br-word'), count = box.querySelector('.br-count'), roundEl = box.querySelector('.br-round');
      const STEPS = [['Breathe in', 'grow'], ['Hold', 'big'], ['Breathe out', 'shrink'], ['Hold', 'small']];
      const ROUNDS = 4;
      let t = 0;
      for (let r = 0; r < ROUNDS; r++) for (const [w, cls] of STEPS) {
        later(() => {
          roundEl.textContent = `Round ${r + 1} of ${ROUNDS}`;
          word.textContent = w; bubble.className = `br-bubble ${cls}`;
          if (w !== 'Hold') speak(w);
          tone(w === 'Breathe in' ? 392 : w === 'Breathe out' ? 294 : 330, 0.8, 0.05);
        }, t);
        for (let s = 4; s >= 1; s--) later(() => { count.textContent = s; }, t + (4 - s) * 1000);
        t += 4000;
      }
      later(() => {
        award(1, 'Calm Breath');
        sfx('win');
        box.innerHTML = '<h2>⭐ Well done</h2><p class="result">How do you feel now? 🙂</p><p class="note">Your body is calmer, and your brain is ready to focus.</p><button class="go-btn">Again ↻</button>';
        box.querySelector('.go-btn').addEventListener('click', play);
      }, t);
    }
    intro();
    return () => { timers.forEach(clearTimeout); if ('speechSynthesis' in window) speechSynthesis.cancel(); };
  }

  /* ---------- Focus Timer (homework sprints with movement breaks) ---------- */

  const BREAKS = ['Do 10 jumping jacks! 🤸‍♀️', 'Stretch up to the sky, then touch your toes 🙆‍♀️', 'Get a drink of water 💧',
    'Dance to a song in your head 💃', 'Do 5 frog jumps 🐸', 'Walk around the room like a robot 🤖', 'Shake out your hands and feet 👐'];
  function startTimer(view) {
    const box = el('div', 'game-card');
    view.append(box);
    let tick = 0, endAt = 0, remaining = 0, total = 0, mode = 'focus';
    const stop = () => clearInterval(tick);
    function setup() {
      stop();
      const sessions = store.get('timer-today', {});
      const done = sessions.date === today() ? sessions.n : 0;
      box.innerHTML = `<h2>Focus Timer ⏱️</h2>
        <label class="ft-label">What are you working on? <input class="ft-task" maxlength="40" placeholder="Homework, reading, practice…" value="${(store.get('timer-task', '') || '').replace(/"/g, '&quot;')}"></label>
        <p class="note">How long can you focus? Start small. You can always do another one!</p>
        <div class="ft-mins">${[5, 10, 15, 20, 25].map((m) => `<button class="ft-min" data-m="${m}">${m} min</button>`).join('')}</div>
        <p class="note">Focus sprints today: <b>${done}</b></p>`;
      box.querySelectorAll('.ft-min').forEach((b) => b.addEventListener('click', () => {
        store.set('timer-task', box.querySelector('.ft-task').value.trim());
        run(+b.dataset.m * 60, 'focus');
      }));
    }
    function run(secs, m) {
      mode = m; total = secs; remaining = secs; endAt = Date.now() + secs * 1000;
      const task = store.get('timer-task', '');
      const isBreak = m === 'break';
      box.innerHTML = `<h2>${isBreak ? 'Break time! 🎉' : task ? `Focus: ${task.replace(/</g, '&lt;')}` : 'Focus time'}</h2>
        ${isBreak ? `<p class="result">${BREAKS[rand(0, BREAKS.length - 1)]}</p>` : '<p class="note">Phone face down, one thing at a time. You\'ve got this!</p>'}
        <div class="ft-ring" style="--p:0"><span class="ft-time"></span></div>
        <div class="jq-row"><button class="go-btn ft-pause">Pause</button><button class="go-btn ghost ft-stop">${isBreak ? 'Skip break' : 'Stop'}</button></div>`;
      const ring = box.querySelector('.ft-ring'), time = box.querySelector('.ft-time'), pause = box.querySelector('.ft-pause');
      let paused = false;
      const draw = () => {
        const s = Math.max(0, Math.ceil(remaining));
        time.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
        ring.style.setProperty('--p', `${(1 - remaining / total) * 100}`);
      };
      draw();
      stop();
      tick = setInterval(() => {
        if (paused) return;
        remaining = (endAt - Date.now()) / 1000;
        draw();
        if (remaining <= 0) { stop(); finished(); }
      }, 250);
      pause.addEventListener('click', () => {
        paused = !paused;
        if (!paused) endAt = Date.now() + remaining * 1000;
        pause.textContent = paused ? 'Keep going' : 'Pause';
      });
      box.querySelector('.ft-stop').addEventListener('click', setup);
    }
    function finished() {
      sfx('win');
      if (mode === 'focus') {
        const got = total >= 15 * 60 ? 3 : total >= 10 * 60 ? 2 : 1;
        award(got, 'Focus sprint');
        const s = store.get('timer-today', {});
        store.set('timer-today', { date: today(), n: (s.date === today() ? s.n : 0) + 1 });
        speak('Great focus! Time for a movement break.');
        run(Math.min(5, Math.max(2, Math.round(total / 300))) * 60, 'break');
      } else {
        speak('Break is over. Ready for another one?');
        setup();
      }
    }
    setup();
    return stop;
  }

  /* ================= Routes and breadcrumbs ================= */

  const crumbs = $('#crumbs'), view = $('#view');
  let cleanup = null;
  PlayTime.css();
  // The top bar wraps on narrow phones, so measure where the game starts instead of guessing.
  const fitTop = () => document.documentElement.style.setProperty('--top', `${Math.round(view.getBoundingClientRect().top + scrollY) + 12}px`);
  addEventListener('resize', fitTop);
  // Daily time limit per game (shared/home.js PlayTime). Calm Breath and the homework Focus Timer don't count.
  const UNTIMED = ['breathe', 'timer'];
  const timed = (g) => !UNTIMED.includes(g.id);
  const timeKey = (g) => `maki:${g.id}`;

  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    const game = GAMES.find((g) => `#${g.id}` === location.hash);
    const trail = [{ icon: '🏠', label: 'Home', href: '../../' }, { icon: '🌟', label: 'Maki', href: '../' }, { icon: '⭐', label: 'Star Quest', href: '#' }];
    if (game) trail.push({ icon: game.icon, label: game.title });
    renderCrumbs(crumbs, trail);
    view.replaceChildren();
    view.className = game ? 'game-view' : '';
    document.title = game ? `${game.title} · Star Quest` : 'Star Quest';
    fitTop();
    currentGame = game ? game.id : null;
    if (game && timed(game) && PlayTime.locked(timeKey(game))) {
      // Used up today: back to the menu with a friendly note.
      PlayTime.lockScreen(game.title, () => { location.hash = ''; });
      currentGame = null;
      view.className = '';
      buildMenu(view);
    } else if (game) {
      const stopGame = game.start(view) || null;
      const stopClock = timed(game) ? PlayTime.track(timeKey(game), game.title, () => {
        if (cleanup) { cleanup(); cleanup = null; }
        PlayTime.lockScreen(game.title, () => { location.hash = ''; });
      }) : null;
      cleanup = () => { if (stopClock) stopClock(); if (stopGame) stopGame(); };
    } else buildMenu(view);
    scrollTo(0, 0);
  }
  addEventListener('hashchange', route);

  const muteBtn = $('#mute');
  const showMute = () => { muteBtn.textContent = muted ? '🔇' : '🔊'; muteBtn.setAttribute('aria-pressed', String(muted)); };
  muteBtn.addEventListener('click', () => { muted = !muted; store.set('muted', muted); showMute(); });
  showMute();
  showStars();
  route();

  window.__quest = { award, stars, GAMES, missionGames, mission, streak };
  registerServiceWorker('../../sw.js', '../../');
})();
