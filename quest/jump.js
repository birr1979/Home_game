// Jump Quest: an original side-scrolling adventure for Star Quest. Run, jump, collect gems,
// stomp grumpy blobs, and open locked gates by answering a question (maths, times tables,
// spelling, science, word meanings). All art is drawn in code. Exposes JumpQuest.mount(root, hooks).
'use strict';

const JumpQuest = (() => {
  const T = 48, ROWS = 11, VIEW_H = ROWS * T;
  const GRAV = 2300, JUMP = 800, SPRING = 1150, RUN = 270, ACC = 2400, FRICTION = 2800;
  const SOLID = new Set(['#', 'B', 'G', 'S']);

  /* ================= Questions ================= */

  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function numberChoices(answer, spread) {
    const set = new Set([answer]);
    while (set.size < 3) { const c = answer + rand(-spread, spread); if (c >= 0 && c !== answer) set.add(c); }
    return shuffle([...set]).map(String);
  }
  const SPELLING = [
    ['because', 'becuase', 'beacuse'], ['friend', 'freind', 'frend'], ['beautiful', 'beutiful', 'beautifull'],
    ['different', 'diffrent', 'differant'], ['believe', 'beleive', 'belive'], ['tomorrow', 'tommorow', 'tomorow'],
    ['library', 'libary', 'liberry'], ['island', 'iland', 'islend'], ['science', 'sience', 'scince'],
    ['favorite', 'favrite', 'favorit'], ['answer', 'anser', 'answar'], ['people', 'peple', 'poeple'],
    ['probably', 'probly', 'probebly'], ['calendar', 'calender', 'calandar'], ['separate', 'seperate', 'separat'],
  ];
  const FACTS = [
    ['How many legs does a spider have?', '8', '6', '10'],
    ['Which planet is closest to the Sun?', 'Mercury', 'Mars', 'Earth'],
    ['What do plants need to make their food?', 'Sunlight', 'Sand', 'Salt'],
    ['How many continents are there?', '7', '5', '9'],
    ['Which of these is a mammal?', 'Whale', 'Shark', 'Frog'],
    ['What gas do we need to breathe in?', 'Oxygen', 'Helium', 'Smoke'],
    ['What is the biggest ocean?', 'Pacific', 'Atlantic', 'Indian'],
    ['How many sides does a hexagon have?', '6', '5', '8'],
    ['What is the largest planet?', 'Jupiter', 'Venus', 'Mars'],
    ['What do bees make?', 'Honey', 'Milk', 'Juice'],
    ['What is water called when it freezes?', 'Ice', 'Steam', 'Fog'],
    ['Which animal is a reptile?', 'Turtle', 'Dolphin', 'Penguin'],
    ['What is the closest star to Earth?', 'The Sun', 'The Moon', 'Mars'],
    ['What makes a rainbow?', 'Sunlight and rain', 'Wind and snow', 'Clouds and sand'],
  ];
  // Library Land: reading words. [word, right, wrong, wrong]
  const SAME = [
    ['big', 'huge', 'tiny', 'slow'], ['happy', 'glad', 'grumpy', 'tired'], ['fast', 'quick', 'late', 'heavy'],
    ['small', 'tiny', 'giant', 'loud'], ['begin', 'start', 'finish', 'forget'], ['shout', 'yell', 'whisper', 'sleep'],
    ['brave', 'bold', 'afraid', 'sleepy'], ['smart', 'clever', 'silly', 'sticky'], ['scared', 'afraid', 'calm', 'proud'],
    ['quiet', 'silent', 'noisy', 'bright'], ['difficult', 'hard', 'easy', 'soft'], ['enormous', 'gigantic', 'little', 'narrow'],
    ['gift', 'present', 'problem', 'pocket'], ['finish', 'end', 'begin', 'enjoy'], ['stare', 'gaze', 'blink', 'shout'],
    ['giggle', 'laugh', 'cry', 'yawn'], ['damp', 'wet', 'dry', 'warm'], ['repair', 'fix', 'break', 'paint'],
  ];
  const OPPOSITE = [
    ['hot', 'cold', 'warm', 'spicy'], ['early', 'late', 'soon', 'first'], ['empty', 'full', 'open', 'clean'],
    ['always', 'never', 'often', 'sometimes'], ['ancient', 'modern', 'old', 'broken'], ['float', 'sink', 'swim', 'drift'],
    ['rough', 'smooth', 'bumpy', 'hard'], ['shallow', 'deep', 'wet', 'low'], ['generous', 'selfish', 'kind', 'rich'],
    ['arrive', 'leave', 'come', 'wait'], ['victory', 'defeat', 'prize', 'game'], ['whisper', 'shout', 'talk', 'listen'],
    ['increase', 'decrease', 'grow', 'add'], ['borrow', 'lend', 'take', 'keep'], ['wide', 'narrow', 'long', 'tall'],
    ['brave', 'cowardly', 'strong', 'bold'], ['noisy', 'quiet', 'loud', 'busy'], ['entrance', 'exit', 'door', 'hallway'],
  ];
  const SOUNDALIKE = [
    ['I can ___ the ocean waves.', 'hear', 'here'], ['They forgot ___ lunch boxes.', 'their', 'there', 'they\'re'],
    ['We ate ___ cookies each.', 'two', 'too', 'to'], ['Put the book over ___.', 'there', 'their', 'they\'re'],
    ['I want to come ___!', 'too', 'two', 'to'], ['We waited for an ___.', 'hour', 'our'],
    ['Can you ___ a letter to Grandma?', 'write', 'right'], ['I ___ the answer!', 'know', 'no'],
    ['Please ___ for me at the gate.', 'wait', 'weight'], ['The dog wagged ___ tail.', 'its', 'it\'s'],
    ['I bought a ___ of shoes.', 'pair', 'pear'], ['The ___ is shining brightly.', 'sun', 'son'],
    ['She ___ a blue dress to the party.', 'wore', 'war'], ['The wind ___ the leaves away.', 'blew', 'blue'],
    ['We saw a ___ in the forest.', 'deer', 'dear'], ['I ___ a great book yesterday.', 'read', 'red'],
  ];
  const QUIZ = {
    add() {
      if (Math.random() < 0.5) { const a = rand(12, 60), b = rand(5, 39); return { q: `${a} + ${b} = ?`, a: String(a + b), c: numberChoices(a + b, 10) }; }
      const a = rand(30, 99), b = rand(5, 29);
      return { q: `${a} − ${b} = ?`, a: String(a - b), c: numberChoices(a - b, 10) };
    },
    times() { const a = rand(2, 10), b = rand(2, 10); return { q: `${a} × ${b} = ?`, a: String(a * b), c: numberChoices(a * b, Math.max(4, a)) }; },
    spell() { const [ok, w1, w2] = SPELLING[rand(0, SPELLING.length - 1)]; return { q: 'Which one is spelled right?', a: ok, c: shuffle([ok, w1, w2]) }; },
    facts() { const [q, ok, w1, w2] = FACTS[rand(0, FACTS.length - 1)]; return { q, a: ok, c: shuffle([ok, w1, w2]) }; },
    words() {
      const kind = rand(0, 2);
      if (kind === 0) { const [w, ok, ...no] = SAME[rand(0, SAME.length - 1)]; return { q: `Which word means the same as "${w}"?`, a: ok, c: shuffle([ok, ...no]) }; }
      if (kind === 1) { const [w, ok, ...no] = OPPOSITE[rand(0, OPPOSITE.length - 1)]; return { q: `What is the opposite of "${w}"?`, a: ok, c: shuffle([ok, ...no]) }; }
      const [q, ok, ...no] = SOUNDALIKE[rand(0, SOUNDALIKE.length - 1)];
      return { q, a: ok, c: shuffle([ok, ...no]) };
    },
  };

  /* ================= Levels ================= */
  // ground: [from, to) columns with ground (gaps are pits); blocks/gems: [x, row, count]; rows 0 (top) to 10.
  const LEVELS = [
    {
      name: 'Sunny Hills', quiz: 'add', topic: 'Adding and taking away', width: 90,
      sky: ['#7fd0ff', '#d8f3ff'], hills: '#8ee08a', ground: '#5bbf4a', dirt: '#b7794a', block: '#c58bff',
      land: [[0, 30], [33, 58], [61, 90]], blocks: [[10, 6, 3], [22, 6, 4], [45, 5, 3], [70, 6, 3]],
      gems: [[5, 7, 3], [10, 5, 3], [22, 5, 4], [31, 6, 2], [27, 3, 1], [27, 2, 1], [45, 4, 3], [52, 7, 3], [59, 6, 2], [70, 5, 3], [78, 7, 3]],
      enemies: [16, 26, 40, 50, 74], gates: [36, 64], springs: [27], checkpoint: 44, goal: 87,
    },
    {
      name: 'Crystal Caves', quiz: 'times', topic: 'Times tables', width: 95,
      sky: ['#3b2a6b', '#7b5cc9'], hills: '#5a44a0', ground: '#7ad6e6', dirt: '#4a3a78', block: '#ff9fd0',
      land: [[0, 20], [23, 40], [42, 44], [47, 70], [73, 95]], blocks: [[8, 6, 3], [14, 5, 2], [30, 6, 3], [52, 6, 2], [56, 4, 2], [74, 6, 4]],
      gems: [[3, 7, 3], [8, 5, 3], [14, 4, 2], [21, 6, 2], [25, 3, 1], [25, 2, 1], [30, 5, 3], [44, 6, 3], [52, 5, 2], [56, 3, 2], [70, 6, 3], [74, 5, 4], [90, 7, 2]],
      enemies: [12, 18, 28, 35, 50, 61, 77, 85], gates: [43, 66, 88], springs: [25], checkpoint: 48, goal: 92,
    },
    {
      name: 'Cloud Kingdom', quiz: 'spell', topic: 'Spelling', width: 100,
      sky: ['#ffb6d5', '#fff0c9'], hills: '#ffd6ea', ground: '#ffffff', dirt: '#ffc2dd', block: '#8fd1ff',
      land: [[0, 14], [17, 22], [25, 30], [33, 48], [51, 56], [59, 75], [78, 100]], blocks: [[10, 6, 2], [19, 5, 2], [38, 6, 3], [44, 4, 2], [62, 6, 3], [68, 5, 2], [85, 6, 3]],
      gems: [[4, 7, 3], [10, 5, 2], [14, 6, 3], [19, 4, 2], [22, 6, 3], [27, 3, 1], [27, 2, 1], [31, 6, 3], [38, 5, 3], [44, 3, 2], [49, 6, 3], [56, 6, 3], [62, 5, 3], [68, 4, 2], [75, 6, 3], [85, 5, 3]],
      enemies: [8, 20, 28, 40, 46, 64, 71, 82, 90], gates: [36, 61, 80], springs: [27], checkpoint: 53, goal: 96,
    },
    {
      name: 'Starry Night', quiz: 'facts', topic: 'Science and world facts', width: 110,
      sky: ['#0f1240', '#3b2f7a'], hills: '#232a66', ground: '#9a7bff', dirt: '#2b2160', block: '#ffd166',
      land: [[0, 12], [15, 26], [29, 33], [36, 52], [55, 70], [73, 78], [81, 110]], blocks: [[6, 6, 3], [18, 6, 2], [22, 4, 2], [40, 6, 3], [46, 5, 2], [58, 6, 3], [64, 4, 2], [90, 6, 3], [94, 5, 2]],
      gems: [[2, 7, 3], [6, 5, 3], [12, 6, 3], [18, 5, 2], [16, 3, 1], [16, 2, 1], [22, 3, 2], [29, 7, 3], [33, 6, 3], [40, 5, 3], [46, 4, 2], [52, 6, 3], [58, 5, 3], [64, 3, 2], [70, 6, 3], [78, 6, 3], [90, 5, 3], [94, 4, 2], [106, 7, 2]],
      enemies: [9, 20, 31, 42, 48, 63, 66, 75, 86, 93, 100], gates: [38, 57, 84, 104], springs: [16], checkpoint: 60, goal: 107,
    },
    {
      name: 'Library Land', quiz: 'words', topic: 'Word meanings and sound-alikes', width: 100,
      sky: ['#ffcf9e', '#fff1d6'], hills: '#e7b27a', ground: '#c97b4a', dirt: '#7a4a2a', block: '#5aa9e6',
      land: [[0, 14], [17, 30], [33, 46], [49, 62], [65, 80], [83, 100]], blocks: [[8, 6, 3], [20, 6, 3], [26, 4, 2], [52, 6, 3], [57, 4, 2], [84, 6, 2]],
      gems: [[3, 7, 3], [8, 5, 3], [14, 6, 3], [20, 5, 3], [24, 3, 1], [24, 2, 1], [30, 6, 3], [36, 7, 3], [46, 6, 3], [52, 5, 3], [57, 3, 2], [62, 6, 3], [68, 7, 3], [80, 6, 3], [86, 7, 3], [95, 7, 2]],
      enemies: [10, 19, 37, 44, 55, 60, 75, 87, 96], gates: [40, 72, 92], springs: [24], checkpoint: 50, goal: 97,
    },
  ];

  function build(spec) {
    const W = spec.width;
    const grid = Array.from({ length: ROWS }, () => Array(W).fill(' '));
    for (const [a, b] of spec.land) for (let x = a; x < b; x++) { grid[9][x] = '#'; grid[10][x] = '#'; }
    for (const [x, y, n] of spec.blocks) for (let i = 0; i < n; i++) grid[y][x + i] = 'B';
    for (const x of spec.gates) for (let y = 5; y <= 8; y++) grid[y][x] = 'G';
    for (const x of spec.springs) grid[8][x] = 'S';
    const gems = [];
    for (const [x, y, n] of spec.gems) for (let i = 0; i < n; i++) gems.push({ x: (x + i) * T + T / 2, y: y * T + T / 2, got: false });
    const enemies = spec.enemies.map((x) => ({ x: x * T + 4, y: 9 * T - 34, w: 40, h: 34, vx: -70, vy: 0, alive: true, squash: 0 }));
    const gates = spec.gates.map((x) => ({ col: x, open: false, anim: 0 }));
    return { spec, W, grid, gems, enemies, gates };
  }

  /* ================= Mount: one game on a root element ================= */

  function mount(root, hooks) {
    const S = hooks.store;
    const progress = S.get('jump-progress', { unlocked: 1, best: [] });
    let hero = S.get('jump-hero', 'ruby');
    let level = null, player = null, cam = 0, raf = 0, last = 0, paused = false, state = 'menu';
    let stats = null, shake = 0, particles = [], message = null;
    const keys = { left: false, right: false, jump: false };
    let jumpHeld = false, jumpBuffered = 0, coyote = 0;

    root.innerHTML = `
      <div class="jq">
        <canvas class="jq-canvas" aria-label="Jump Quest game"></canvas>
        <div class="jq-touch" aria-hidden="true">
          <button class="jq-btn" data-k="left">◀</button><button class="jq-btn" data-k="right">▶</button>
          <span class="jq-gap"></span><button class="jq-btn jump" data-k="jump">⤒</button>
        </div>
        <div class="jq-panel" hidden></div>
      </div>`;
    const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
    const panel = root.querySelector('.jq-panel');
    let viewW = 960, scale = 1;

    function resize() {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(r.width * dpr)); canvas.height = Math.max(1, Math.round(r.height * dpr));
      scale = canvas.height / VIEW_H; viewW = canvas.width / scale;
    }
    const ro = new ResizeObserver(resize); ro.observe(canvas);

    /* ---------- Panels: hero and level choice, questions, results ---------- */

    function showPanel(html) { panel.innerHTML = html; panel.hidden = false; }
    function hidePanel() { panel.hidden = true; panel.innerHTML = ''; }

    function menu() {
      state = 'menu'; paused = true;
      const heroes = [['ruby', 'Ruby', '#ff4d5e'], ['jade', 'Jade', '#2fbf5b']];
      showPanel(`
        <h2>Jump Quest</h2>
        <p class="jq-sub">Pick your hero</p>
        <div class="jq-heroes">${heroes.map(([id, name, c]) => `
          <button class="jq-hero${id === hero ? ' on' : ''}" data-hero="${id}" style="--c:${c}">
            <canvas width="90" height="110" data-draw="${id}"></canvas><span>${name}</span></button>`).join('')}
        </div>
        <p class="jq-sub">Pick a world</p>
        <div class="jq-levels">${LEVELS.map((l, i) => {
          const locked = i + 1 > progress.unlocked, best = progress.best[i] || 0;
          return `<button class="jq-level" data-level="${i}" ${locked ? 'disabled' : ''} style="--a:${l.sky[0]};--b:${l.sky[1]}">
            <b>${i + 1}. ${l.name}</b><small>${locked ? '🔒 Finish the world before' : l.topic}</small>
            <span class="jq-best">${'★'.repeat(best)}${'☆'.repeat(3 - best)}</span></button>`;
        }).join('')}</div>
        <p class="jq-help">Arrows or A/D to run, Space or ↑ to jump. On a phone or tablet, use the buttons.</p>`);
      panel.querySelectorAll('canvas[data-draw]').forEach((c) => {
        const g = c.getContext('2d'); g.translate(45, 104); g.scale(1.45, 1.45); drawHero(g, c.dataset.draw, 0, 0, 1, 0.4, false);
      });
      panel.querySelectorAll('.jq-hero').forEach((b) => b.addEventListener('click', () => {
        hero = b.dataset.hero; S.set('jump-hero', hero); hooks.sfx('pick');
        panel.querySelectorAll('.jq-hero').forEach((x) => x.classList.toggle('on', x === b));
      }));
      panel.querySelectorAll('.jq-level').forEach((b) => b.addEventListener('click', () => start(+b.dataset.level)));
    }

    function start(i) {
      level = build(LEVELS[i]); level.index = i;
      stats = { gems: 0, firstTry: 0, asked: 0, time: 0 };
      spawnAt(2);
      hidePanel(); state = 'play'; paused = false;
      hooks.sfx('start');
      message = { text: LEVELS[i].name, t: 2.2 };
    }
    function spawnAt(col) {
      player = { x: col * T + 9, y: 9 * T - 58, w: 30, h: 58, vx: 0, vy: 0, dir: 1, ground: false, hearts: 3, hurt: 2, run: 0 };
      if (level) level.checkpointReached = level.checkpointReached || false;
    }

    function ask(gate) {
      paused = true; state = 'ask';
      const q = QUIZ[level.spec.quiz]();
      let first = true;
      stats.asked++;
      showPanel(`
        <div class="jq-lock">🔒</div>
        <h2 class="jq-q">${q.q}</h2>
        <div class="jq-choices">${q.c.map((c) => `<button class="jq-choice" data-c="${c}">${c}</button>`).join('')}</div>
        <p class="jq-sub jq-feedback">Answer to open the gate!</p>`);
      panel.querySelectorAll('.jq-choice').forEach((b) => b.addEventListener('click', () => {
        if (b.dataset.c === q.a) {
          b.classList.add('right');
          hooks.sfx('right');
          if (first) stats.firstTry++;
          gate.open = true;
          for (let y = 5; y <= 8; y++) level.grid[y][gate.col] = ' ';
          burst(gate.col * T + T / 2, 7 * T, '#ffd166', 18);
          setTimeout(() => { hidePanel(); state = 'play'; paused = false; last = performance.now(); }, 650);
        } else {
          first = false;
          b.classList.add('wrong'); b.disabled = true;
          hooks.sfx('wrong');
          panel.querySelector('.jq-feedback').textContent = 'Not quite. Try another one!';
        }
      }));
    }

    function finish() {
      state = 'done'; paused = true;
      const total = level.gems.length;
      const stars = 1 + (stats.gems >= total / 2 ? 1 : 0) + (stats.firstTry === stats.asked ? 1 : 0);
      const i = level.index;
      progress.best[i] = Math.max(progress.best[i] || 0, stars);
      progress.unlocked = Math.max(progress.unlocked, Math.min(LEVELS.length, i + 2));
      S.set('jump-progress', progress);
      hooks.award(stars, `Jump Quest: ${LEVELS[i].name}`);
      hooks.sfx('win');
      showPanel(`
        <div class="jq-big">${'⭐'.repeat(stars)}</div>
        <h2>${LEVELS[i].name} done!</h2>
        <ul class="jq-results">
          <li>💎 Gems: <b>${stats.gems} / ${total}</b> ${stats.gems >= total / 2 ? '✔' : '(get half for a star)'}</li>
          <li>🔓 Gates right first time: <b>${stats.firstTry} / ${stats.asked}</b> ${stats.firstTry === stats.asked ? '✔' : ''}</li>
          <li>⏱️ Time: <b>${Math.round(stats.time)} s</b></li>
        </ul>
        <div class="jq-row">
          <button class="jq-choice" data-act="again">↻ Play again</button>
          ${i + 1 < LEVELS.length ? '<button class="jq-choice primary" data-act="next">Next world ▶</button>' : '<button class="jq-choice primary" data-act="menu">All worlds</button>'}
        </div>`);
      panel.querySelector('[data-act="again"]').addEventListener('click', () => start(i));
      panel.querySelector('[data-act="next"]')?.addEventListener('click', () => start(i + 1));
      panel.querySelector('[data-act="menu"]')?.addEventListener('click', menu);
    }

    /* ---------- Physics ---------- */

    const tile = (c, r) => (c < 0 ? '#' : c >= level.W || r < 0 || r >= ROWS ? ' ' : level.grid[r][c]);
    const solid = (c, r) => SOLID.has(tile(c, r));

    function collide(e, axis, onTile) {
      const c0 = Math.floor(e.x / T), c1 = Math.floor((e.x + e.w - 0.01) / T);
      const r0 = Math.floor(e.y / T), r1 = Math.floor((e.y + e.h - 0.01) / T);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        if (!solid(c, r)) continue;
        if (axis === 'x') { if (e.vx > 0) e.x = c * T - e.w; else if (e.vx < 0) e.x = (c + 1) * T; }
        else if (e.vy > 0) { e.y = r * T - e.h; } else if (e.vy < 0) { e.y = (r + 1) * T; }
        if (onTile) onTile(tile(c, r), c, r, axis);
        return true;
      }
      return false;
    }

    function update(dt) {
      stats.time += dt;
      const p = player;
      // Running with a little slide
      const want = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (want) { p.vx += want * ACC * dt; p.dir = want; } else {
        const f = FRICTION * dt; p.vx = Math.abs(p.vx) <= f ? 0 : p.vx - Math.sign(p.vx) * f;
      }
      p.vx = Math.max(-RUN, Math.min(RUN, p.vx));
      // Jumping: buffered press, a moment of "coyote time" after leaving a ledge, and a shorter hop on a quick tap
      if (keys.jump && !jumpHeld) jumpBuffered = 0.12;
      jumpHeld = keys.jump;
      jumpBuffered -= dt; coyote = p.ground ? 0.1 : coyote - dt;
      if (jumpBuffered > 0 && coyote > 0) { p.vy = -JUMP; jumpBuffered = 0; coyote = 0; hooks.sfx('jump'); }
      if (!keys.jump && p.vy < -300) p.vy += GRAV * 1.6 * dt;
      p.vy = Math.min(p.vy + GRAV * dt, 1100);

      p.x += p.vx * dt;
      collide(p, 'x', (t, c) => {
        if (t === 'G') { const g = level.gates.find((x) => x.col === c); if (g && !g.open) { p.vx = 0; ask(g); } }
        p.vx = 0;
      });
      p.ground = false;
      p.y += p.vy * dt;
      collide(p, 'y', (t, c, r) => {
        if (p.vy > 0) {
          p.ground = true;
          if (t === 'S') { p.vy = -SPRING; p.ground = false; hooks.sfx('boing'); level.springHit = { c, t: 0.25 }; return; }
        } else if (t === 'B') { level.bump = { c, r, t: 0.15 }; hooks.sfx('bump'); }
        p.vy = 0;
      });
      p.run += Math.abs(p.vx) * dt * 0.05;
      if (p.hurt > 0) p.hurt -= dt;

      // Pits
      if (p.y > VIEW_H + 120) { loseHeart(true); return; }

      // Gems
      for (const g of level.gems) {
        if (g.got) continue;
        if (Math.abs(g.x - (p.x + p.w / 2)) < 30 && Math.abs(g.y - (p.y + p.h / 2)) < 40) {
          g.got = true; stats.gems++; hooks.sfx('gem'); burst(g.x, g.y, '#7ff3ff', 6);
        }
      }

      // Blobs: walk, turn at walls and ledges; stomp from above, ouch from the side
      for (const e of level.enemies) {
        if (!e.alive) { e.squash -= dt; continue; }
        if (e.x + e.w < cam - 200 || e.x > cam + viewW + 200) continue;
        e.vy = Math.min(e.vy + GRAV * dt, 1100);
        e.x += e.vx * dt;
        if (collide(e, 'x')) e.vx = -e.vx;
        e.y += e.vy * dt;
        if (collide(e, 'y')) e.vy = 0;
        const ahead = Math.floor((e.vx > 0 ? e.x + e.w + 2 : e.x - 2) / T), below = Math.floor((e.y + e.h + 4) / T);
        if (!solid(ahead, below)) e.vx = -e.vx;
        if (e.y > VIEW_H + 100) e.alive = false;
        if (p.x < e.x + e.w && p.x + p.w > e.x && p.y < e.y + e.h && p.y + p.h > e.y) {
          if (p.vy > 0 && p.y + p.h - e.y < 26) {
            e.alive = false; e.squash = 0.4; p.vy = -560; hooks.sfx('stomp'); burst(e.x + e.w / 2, e.y + e.h, '#c9a2ff', 10);
          } else if (p.hurt <= 0) {
            p.vx = (p.x < e.x ? -1 : 1) * 260; p.vy = -420; loseHeart(false);
          }
        }
      }

      // Checkpoint lantern and the goal star
      const cx = p.x + p.w / 2;
      if (!level.checkpointReached && cx > level.spec.checkpoint * T) {
        level.checkpointReached = true; hooks.sfx('check'); message = { text: 'Checkpoint! 🏮', t: 1.5 };
      }
      if (cx > level.spec.goal * T + 10) finish();

      cam = Math.max(0, Math.min(level.W * T - viewW, p.x - viewW * 0.4));
      for (const q of particles) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 900 * dt; q.t -= dt; }
      particles = particles.filter((q) => q.t > 0);
      if (message) { message.t -= dt; if (message.t <= 0) message = null; }
      if (shake > 0) shake -= dt;
      for (const g of level.gates) if (g.open && g.anim < 1) g.anim = Math.min(1, g.anim + dt * 2);
      if (level.bump) { level.bump.t -= dt; if (level.bump.t <= 0) level.bump = null; }
      if (level.springHit) { level.springHit.t -= dt; if (level.springHit.t <= 0) level.springHit = null; }
    }

    function loseHeart(fell) {
      const p = player;
      p.hearts--; shake = 0.3; hooks.sfx('ouch');
      if (fell || p.hearts <= 0) {
        const hearts = p.hearts <= 0 ? 3 : p.hearts;
        spawnAt(level.checkpointReached ? level.spec.checkpoint : 2);
        player.hearts = hearts;
        message = { text: p.hearts <= 0 ? 'Try again from the lantern!' : 'Whoops!', t: 1.6 };
        if (!level.checkpointReached && p.hearts <= 0) message.text = 'Try again!';
      } else p.hurt = 1.5;
    }

    function burst(x, y, color, n) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, s = 120 + Math.random() * 220;
        particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 200, t: 0.6 + Math.random() * 0.3, color });
      }
    }

    /* ---------- Drawing ---------- */

    function roundRect(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }

    function drawHero(g, id, x, y, dir, run, air) {
      const shirt = id === 'jade' ? '#2fbf5b' : '#ff4d5e', hair = id === 'jade' ? '#2b1a12' : '#7a3b12';
      g.save(); g.translate(x, y); g.scale(dir, 1);
      const leg = air ? 0.6 : Math.sin(run * 6) * 0.7;
      // legs and shoes
      g.strokeStyle = '#3a4a9a'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-5, -20); g.lineTo(-5 + leg * 8, -6); g.moveTo(5, -20); g.lineTo(5 - leg * 8, -6); g.stroke();
      g.fillStyle = '#fff';
      g.beginPath(); g.ellipse(-5 + leg * 8 + 2, -3, 7, 4, 0, 0, Math.PI * 2); g.ellipse(5 - leg * 8 + 2, -3, 7, 4, 0, 0, Math.PI * 2); g.fill();
      // body
      g.fillStyle = shirt; roundRect(g, -12, -40, 24, 24, 8); g.fill();
      g.fillStyle = '#ffd166'; g.beginPath(); g.arc(0, -30, 3.5, 0, Math.PI * 2); g.fill(); // star badge
      // arms
      g.strokeStyle = '#f2c09b'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(-10, -36); g.lineTo(-16, air ? -48 : -24 - leg * 3); g.moveTo(10, -36); g.lineTo(16, air ? -48 : -24 + leg * 3); g.stroke();
      // head, hair and ponytail
      g.fillStyle = hair;
      g.beginPath(); g.ellipse(-15, -54, 7, 11, 0.6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f2c09b'; g.beginPath(); g.arc(0, -54, 13, 0, Math.PI * 2); g.fill();
      g.fillStyle = hair; g.beginPath(); g.arc(0, -57, 13.5, Math.PI * 1.05, Math.PI * 1.95); g.fill();
      g.fillStyle = shirt; g.beginPath(); g.arc(-10, -64, 4, 0, Math.PI * 2); g.fill(); // hair bow
      g.fillStyle = '#2b2140'; g.beginPath(); g.arc(5, -54, 2.2, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#2b2140'; g.lineWidth = 1.8; g.beginPath(); g.arc(4, -49, 4, 0.2, Math.PI - 0.6); g.stroke();
      g.fillStyle = 'rgba(255,120,140,.5)'; g.beginPath(); g.arc(9, -50, 2.5, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    function drawBlob(g, e, t) {
      const x = e.x + e.w / 2, y = e.y + e.h;
      g.save(); g.translate(x, y);
      if (!e.alive) g.scale(1.4, 0.35);
      else g.scale(1 + Math.sin(t * 8) * 0.05, 1 - Math.sin(t * 8) * 0.05);
      g.fillStyle = '#8f5bd6';
      g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(-22, -36, 0, -36); g.quadraticCurveTo(22, -36, 20, 0); g.closePath(); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(-7, -20, 6, 0, Math.PI * 2); g.arc(7, -20, 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2b2140'; const look = Math.sign(e.vx) * 2;
      g.beginPath(); g.arc(-7 + look, -19, 3, 0, Math.PI * 2); g.arc(7 + look, -19, 3, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#2b2140'; g.lineWidth = 2.5; // grumpy brows
      g.beginPath(); g.moveTo(-13, -29); g.lineTo(-3, -26); g.moveTo(13, -29); g.lineTo(3, -26); g.stroke();
      g.restore();
    }

    function draw(t) {
      const g = ctx, L = level.spec;
      g.setTransform(1, 0, 0, 1, 0, 0);
      const sky = g.createLinearGradient(0, 0, 0, canvas.height);
      sky.addColorStop(0, L.sky[0]); sky.addColorStop(1, L.sky[1]);
      g.fillStyle = sky; g.fillRect(0, 0, canvas.width, canvas.height);
      const sx = shake > 0 ? (Math.random() - 0.5) * 8 : 0;
      g.setTransform(scale, 0, 0, scale, 0, 0);

      // Far hills and stars move slower than the ground
      g.fillStyle = L.hills;
      for (let i = -1; i < viewW / 260 + 2; i++) {
        const hx = i * 260 - ((cam * 0.3) % 260);
        g.beginPath(); g.arc(hx, VIEW_H - 40, 160, Math.PI, 0); g.fill();
      }
      if (L.name === 'Starry Night' || L.name === 'Crystal Caves') {
        g.fillStyle = 'rgba(255,255,220,.8)';
        for (let i = 0; i < 40; i++) { const x = ((i * 157 - cam * 0.1) % viewW + viewW) % viewW, y = (i * 61) % 260; g.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + i); g.fillRect(x, y, 3, 3); }
        g.globalAlpha = 1;
      } else {
        g.fillStyle = 'rgba(255,255,255,.85)';
        for (let i = 0; i < 6; i++) {
          const x = ((i * 230 - cam * 0.2 + t * 8) % (viewW + 200) + viewW + 200) % (viewW + 200) - 100, y = 50 + (i * 47) % 140;
          g.beginPath(); g.arc(x, y, 24, 0, Math.PI * 2); g.arc(x + 26, y - 10, 30, 0, Math.PI * 2); g.arc(x + 54, y, 22, 0, Math.PI * 2); g.fill();
        }
      }

      g.translate(-Math.round(cam) + sx, 0);
      const c0 = Math.max(0, Math.floor(cam / T) - 1), c1 = Math.min(level.W, Math.ceil((cam + viewW) / T) + 1);
      for (let r = 0; r < ROWS; r++) for (let c = c0; c < c1; c++) {
        const k = level.grid[r][c], x = c * T, y = r * T;
        if (k === '#') {
          g.fillStyle = L.dirt; g.fillRect(x, y, T + 1, T + 1);
          if (r === 9) { g.fillStyle = L.ground; roundRect(g, x - 1, y - 4, T + 2, 16, 6); g.fill(); }
        } else if (k === 'B') {
          const by = level.bump && level.bump.c === c && level.bump.r === r ? -8 : 0;
          g.fillStyle = L.block; roundRect(g, x + 2, y + 2 + by, T - 4, T - 4, 10); g.fill();
          g.fillStyle = 'rgba(255,255,255,.35)'; roundRect(g, x + 8, y + 7 + by, T - 24, 8, 4); g.fill();
        } else if (k === 'G') {
          g.fillStyle = '#a0662e'; g.fillRect(x + 4, y, T - 8, T);
          g.fillStyle = '#7a4a1e'; g.fillRect(x + 4, y + 20, T - 8, 6);
          if (r === 6) {
            g.fillStyle = '#ffd166'; roundRect(g, x + 10, y + 14, 28, 24, 6); g.fill();
            g.fillStyle = '#2b2140'; g.font = 'bold 22px system-ui'; g.textAlign = 'center'; g.fillText('?', x + 24, y + 34);
          }
        } else if (k === 'S') {
          const squish = level.springHit && level.springHit.c === c ? 10 : 0;
          g.fillStyle = '#ff5d73'; roundRect(g, x + 4, y + 12 + squish, T - 8, 10, 5); g.fill();
          g.strokeStyle = '#999'; g.lineWidth = 4; g.beginPath();
          for (let i = 0; i < 4; i++) { g.moveTo(x + 10, y + 26 + i * 5 + squish / 2); g.lineTo(x + T - 10, y + 24 + i * 5 + squish / 2); }
          g.stroke();
        }
      }
      // Opening gates slide down into the ground
      for (const gate of level.gates) if (gate.open && gate.anim < 1) {
        g.globalAlpha = 1 - gate.anim; g.fillStyle = '#a0662e'; g.fillRect(gate.col * T + 4, 5 * T + gate.anim * 4 * T, T - 8, 4 * T * (1 - gate.anim)); g.globalAlpha = 1;
      }
      // Checkpoint lantern and goal star
      const ck = L.checkpoint * T;
      g.fillStyle = '#6b4a2b'; g.fillRect(ck + 20, 9 * T - 110, 6, 110);
      g.fillStyle = level.checkpointReached ? '#ffd166' : '#ccc';
      roundRect(g, ck + 8, 9 * T - 130, 30, 34, 10); g.fill();
      const gx = L.goal * T + T / 2, gy = 9 * T - 90;
      g.save(); g.translate(gx, gy); g.rotate(t); g.fillStyle = '#ffd166';
      g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5, rr = i % 2 ? 22 : 50; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.fill(); g.restore();
      g.fillStyle = 'rgba(255,209,102,.25)'; g.beginPath(); g.arc(gx, gy, 70 + Math.sin(t * 3) * 6, 0, Math.PI * 2); g.fill();

      // Gems
      for (const gm of level.gems) {
        if (gm.got || gm.x < cam - T || gm.x > cam + viewW + T) continue;
        const bob = Math.sin(t * 3 + gm.x) * 4, w = 12 * Math.abs(Math.cos(t * 2 + gm.x));
        g.fillStyle = '#4fe3ff'; g.beginPath();
        g.moveTo(gm.x, gm.y - 15 + bob); g.lineTo(gm.x + w + 2, gm.y + bob); g.lineTo(gm.x, gm.y + 15 + bob); g.lineTo(gm.x - w - 2, gm.y + bob); g.fill();
        g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(gm.x - 2, gm.y - 9 + bob, 3, 6);
      }
      for (const e of level.enemies) if (e.alive || e.squash > 0) drawBlob(g, e, t);
      const p = player;
      if (!(p.hurt > 0 && Math.floor(t * 12) % 2)) drawHero(g, hero, p.x + p.w / 2, p.y + p.h, p.dir, p.run, !p.ground);
      for (const q of particles) { g.globalAlpha = Math.min(1, q.t * 2); g.fillStyle = q.color; g.fillRect(q.x - 3, q.y - 3, 6, 6); }
      g.globalAlpha = 1;

      // HUD
      g.setTransform(scale, 0, 0, scale, 0, 0);
      g.font = 'bold 26px system-ui'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillStyle = 'rgba(0,0,0,.25)'; roundRect(g, 10, 10, 250, 44, 22); g.fill();
      g.fillStyle = '#fff';
      g.fillText(`${'❤️'.repeat(Math.max(0, p.hearts))}   💎 ${stats.gems}`, 24, 33);
      if (message) {
        g.globalAlpha = Math.min(1, message.t * 2);
        g.font = '900 44px system-ui'; g.textAlign = 'center';
        g.fillStyle = 'rgba(43,33,64,.55)'; g.fillText(message.text, viewW / 2 + 3, 133);
        g.fillStyle = '#fff'; g.fillText(message.text, viewW / 2, 130);
        g.globalAlpha = 1;
      }
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(1 / 30, (now - last) / 1000 || 0);
      last = now;
      if (!level) { const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#7fd0ff'; g.fillRect(0, 0, canvas.width, canvas.height); return; }
      if (!paused) update(dt);
      draw(now / 1000);
    }

    /* ---------- Input ---------- */

    const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump' };
    const onKey = (e) => {
      const k = KEYMAP[e.code];
      if (!k || state !== 'play') return;
      e.preventDefault();
      keys[k] = e.type === 'keydown';
    };
    addEventListener('keydown', onKey); addEventListener('keyup', onKey);
    root.querySelectorAll('.jq-btn').forEach((b) => {
      const k = b.dataset.k;
      const on = (e) => { e.preventDefault(); keys[k] = true; b.classList.add('down'); };
      const off = () => { keys[k] = false; b.classList.remove('down'); };
      b.addEventListener('pointerdown', on);
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => b.addEventListener(t, off));
    });
    const onHide = () => { if (document.hidden) { keys.left = keys.right = keys.jump = false; } };
    document.addEventListener('visibilitychange', onHide);

    resize();
    menu();
    last = performance.now();
    raf = requestAnimationFrame(frame);

    // For tests: peek at the game and jump straight to places.
    root.__jq = { get state() { return state; }, get player() { return player; }, get level() { return level; }, get stats() { return stats; }, start, finish };

    return function unmount() {
      cancelAnimationFrame(raf); ro.disconnect();
      removeEventListener('keydown', onKey); removeEventListener('keyup', onKey);
      document.removeEventListener('visibilitychange', onHide);
      root.innerHTML = '';
    };
  }

  return { mount, LEVELS, QUIZ };
})();
