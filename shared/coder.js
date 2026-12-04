// Coder: a grid puzzle that teaches programming. Build a list of commands, press Run, watch it go.
//   Theme 'robot' (Maki): drive the robot onto the star.
//   Theme 'striker' (Nati): dribble into position, then SHOOT; the ball flies straight until it hits the goal
//   (scores), a defender (blocked) or leaves the pitch (miss).
// Grid chars: '.' free, '#' blocker (cone/defender/wall), 'G' goal (striker) or '*' star (robot), 'P' start.
// Coder.mount(root, { theme, levels, store, sfx, award, prefix }) → cleanup
'use strict';

const Coder = (() => {
  const DIRS = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  const LEFT = { N: 'W', W: 'S', S: 'E', E: 'N' }, RIGHT = { N: 'E', E: 'S', S: 'W', W: 'N' };
  const ROT = { N: 0, E: 90, S: 180, W: 270 };

  function parse(level) {
    const rows = level.grid.map((r) => r.replace(/\s/g, ''));
    let start = null;
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'P') start = { x, y, d: level.dir }; }));
    return { rows, w: rows[0].length, h: rows.length, start };
  }
  const cell = (L, x, y) => (x < 0 || y < 0 || x >= L.w || y >= L.h ? null : L.rows[y][x]);

  // Expand repeats: a 'x2'/'x3' chip repeats the command right after it.
  function expand(prog) {
    const out = [];
    for (let i = 0; i < prog.length; i++) {
      const c = prog[i];
      if (c === 'x2' || c === 'x3') {
        const nxt = prog[i + 1];
        if (nxt && nxt !== 'x2' && nxt !== 'x3') { for (let k = 0; k < (c === 'x2' ? 2 : 3); k++) out.push(nxt); i++; }
      } else out.push(c);
    }
    return out;
  }

  // Run a program; returns the list of frames and the result ('win' | 'crash' | 'blocked' | 'miss' | 'short').
  function simulate(L, theme, prog) {
    let { x, y, d } = L.start;
    const frames = [{ x, y, d }];
    for (const c of expand(prog)) {
      if (c === 'L') { d = LEFT[d]; frames.push({ x, y, d }); } else if (c === 'R') { d = RIGHT[d]; frames.push({ x, y, d }); }
      else if (c === 'F') {
        const nx = x + DIRS[d][0], ny = y + DIRS[d][1], t = cell(L, nx, ny);
        if (t === null || t === '#' || (theme === 'striker' && t === 'G')) { frames.push({ x, y, d, bump: true }); return { frames, result: 'crash' }; }
        x = nx; y = ny;
        frames.push({ x, y, d });
        if (theme === 'robot' && t === '*') return { frames, result: 'win' };
      } else if (c === 'K') {
        let bx = x, by = y;
        const path = [];
        for (;;) {
          bx += DIRS[d][0]; by += DIRS[d][1];
          const t = cell(L, bx, by);
          if (t === null) { frames.push({ x, y, d, ball: path, end: 'miss' }); return { frames, result: 'miss' }; }
          path.push([bx, by]);
          if (t === '#') { frames.push({ x, y, d, ball: path, end: 'blocked' }); return { frames, result: 'blocked' }; }
          if (t === 'G') { frames.push({ x, y, d, ball: path, end: 'goal' }); return { frames, result: 'win' }; }
        }
      }
    }
    return { frames, result: 'short' };
  }

  // Fewest basic commands that solve the level (breadth-first search). Used for the 3-star target and by tests.
  function par(level, theme) {
    const L = parse(level), seen = new Set(), q = [[L.start.x, L.start.y, L.start.d, 0]];
    seen.add(`${L.start.x},${L.start.y},${L.start.d}`);
    while (q.length) {
      const [x, y, d, n] = q.shift();
      if (theme === 'striker') {
        if (simulate({ ...L, start: { x, y, d } }, theme, ['K']).result === 'win') return n + 1;
      }
      for (const c of ['F', 'L', 'R']) {
        const r = simulate({ ...L, start: { x, y, d } }, theme, [c]);
        if (r.result === 'win') return n + 1;
        if (r.result === 'crash') continue;
        const f = r.frames[r.frames.length - 1], key = `${f.x},${f.y},${f.d}`;
        if (!seen.has(key)) { seen.add(key); q.push([f.x, f.y, f.d, n + 1]); }
      }
    }
    return Infinity;
  }

  function mount(root, opts) {
    const { theme, levels, store, sfx, award, prefix = 'coder' } = opts;
    const striker = theme === 'striker';
    const CMDS = [['F', '⬆️', 'Forward'], ['L', '↩️', 'Turn left'], ['R', '↪️', 'Turn right'], ...(striker ? [['K', '⚽', 'Shoot']] : []), ['x2', '×2', 'Repeat next twice'], ['x3', '×3', 'Repeat next 3 times']];
    const ICON = Object.fromEntries(CMDS.map(([k, i]) => [k, i]));
    const best = () => store.get(`${prefix}-best`, []);
    let timers = [], running = false;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const box = document.createElement('div');
    box.className = `game-card coder ${theme}`;
    root.append(box);

    function list() {
      const b = best();
      box.innerHTML = `<h2>${striker ? 'Code the Striker ⚽' : 'Robot Path 🤖'}</h2>
        <p class="note">${striker ? 'Program your striker: move into position, then shoot into the goal. Defenders block the ball!' : 'Program the robot: give it steps to reach the star.'}
        Plan all your steps first, then press ▶ Run.</p>
        <div class="cd-levels">${levels.map((l, i) => {
          const open = i === 0 || b[i - 1];
          return `<button class="cd-level" data-i="${i}" ${open ? '' : 'disabled'}><b>${i + 1}</b><span>${l.name}</span><i>${b[i] ? '⭐'.repeat(b[i]) : open ? 'New' : '🔒'}</i></button>`;
        }).join('')}</div>`;
      box.querySelectorAll('.cd-level').forEach((el) => el.addEventListener('click', () => play(+el.dataset.i)));
    }

    function play(i) {
      const level = levels[i], L = parse(level), target = par(level, theme);
      let prog = [];
      box.innerHTML = `<div class="sg-top"><span>Level ${i + 1}: ${level.name}</span><span class="cd-par">⭐⭐⭐ in ${target} step${target === 1 ? '' : 's'} or fewer</span></div>
        ${level.tip ? `<p class="note cd-tip">💡 ${level.tip}</p>` : ''}
        <div class="cd-board" style="--w:${L.w};--h:${L.h}"></div>
        <div class="cd-prog" aria-label="Your program"><span class="cd-empty">Tap the buttons below to add steps</span></div>
        <div class="cd-cmds">${CMDS.map(([k, ic, label]) => `<button class="cd-cmd" data-k="${k}" aria-label="${label}" title="${label}">${ic}</button>`).join('')}</div>
        <div class="jq-row"><button class="go-btn ghost cd-undo">⌫ Undo</button><button class="go-btn ghost cd-clear">Clear</button><button class="go-btn cd-run">▶ Run</button></div>
        <p class="sg-msg cd-msg"></p>
        <button class="go-btn ghost cd-back">All levels</button>`;
      const board = box.querySelector('.cd-board'), progEl = box.querySelector('.cd-prog'), msg = box.querySelector('.cd-msg');
      for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
        const t = L.rows[y][x], c = document.createElement('div');
        c.className = `cd-cell${t === '#' ? ' block' : ''}${t === 'G' ? ' goal' : ''}${t === '*' ? ' star' : ''}`;
        c.textContent = t === '#' ? (striker ? '🧍' : '🪨') : t === 'G' ? '🥅' : t === '*' ? '⭐' : '';
        board.append(c);
      }
      const hero = document.createElement('div');
      hero.className = 'cd-hero';
      hero.innerHTML = `<span class="cd-face">${striker ? '🏃' : '🤖'}</span><span class="cd-arrow">▲</span>`;
      board.append(hero);
      const ball = document.createElement('div');
      ball.className = 'cd-ball'; ball.textContent = '⚽'; ball.hidden = true;
      board.append(ball);
      const place = (el, x, y) => { el.style.left = `calc(6px + ${x} * ((100% - 12px - ${L.w - 1} * 4px) / ${L.w} + 4px))`; el.style.top = `calc(6px + ${y} * ((100% - 12px - ${L.h - 1} * 4px) / ${L.h} + 4px))`; };
      const pose = (f) => { place(hero, f.x, f.y); hero.querySelector('.cd-arrow').style.transform = `rotate(${ROT[f.d]}deg)`; };
      pose(L.start);

      function drawProg(active = -1) {
        progEl.innerHTML = prog.length ? prog.map((c, k) => `<span class="cd-chip${k === active ? ' on' : ''}${c.startsWith('x') ? ' rep' : ''}">${ICON[c]}</span>`).join('') : '<span class="cd-empty">Tap the buttons below to add steps</span>';
      }
      box.querySelectorAll('.cd-cmd').forEach((b) => b.addEventListener('click', () => {
        if (running || prog.length >= 30) return;
        prog.push(b.dataset.k); sfx('pick'); drawProg(); msg.textContent = '';
      }));
      box.querySelector('.cd-undo').addEventListener('click', () => { if (!running) { prog.pop(); drawProg(); } });
      box.querySelector('.cd-clear').addEventListener('click', () => { if (!running) { prog = []; drawProg(); pose(L.start); ball.hidden = true; } });
      box.querySelector('.cd-back').addEventListener('click', () => { if (!running) list(); });
      box.querySelector('.cd-run').addEventListener('click', () => {
        if (running || !prog.length) return;
        running = true; ball.hidden = true;
        const { frames, result } = simulate(L, theme, prog);
        pose(frames[0]);
        frames.slice(1).forEach((f, k) => later(() => {
          pose(f);
          if (f.bump) { hero.classList.remove('bump'); void hero.offsetWidth; hero.classList.add('bump'); sfx('bump'); }
          if (f.ball) {
            ball.hidden = false; place(ball, f.x, f.y);
            f.ball.forEach(([bx, by], j) => later(() => place(ball, bx, by), 120 * (j + 1)));
            later(() => sfx(f.end === 'goal' ? 'win' : 'wrong'), 120 * f.ball.length + 100);
          } else if (!f.bump) sfx('tick');
        }, 380 * (k + 1)));
        const extra = frames.some((f) => f.ball) ? 120 * (frames[frames.length - 1].ball || []).length + 300 : 0;
        later(() => {
          running = false;
          const steps = prog.length;
          if (result === 'win') {
            const stars = steps <= target ? 3 : steps <= target + 3 ? 2 : 1;
            const b = best(); b[i] = Math.max(b[i] || 0, stars); store.set(`${prefix}-best`, b);
            award(stars, `${striker ? 'Code the Striker' : 'Robot Path'} ${i + 1}`);
            msg.innerHTML = `${striker ? '⚽ GOAL!' : '⭐ You made it!'} ${'⭐'.repeat(stars)} with ${steps} steps${stars < 3 ? ` (can you do it in ${target}?)` : ''}`;
            if (i + 1 < levels.length) {
              const nb = document.createElement('button'); nb.className = 'go-btn cd-next'; nb.textContent = 'Next level ▶';
              nb.addEventListener('click', () => play(i + 1));
              msg.append(document.createElement('br'), nb);
            }
          } else {
            msg.textContent = {
              crash: striker ? 'Bump! Something is in the way. Fix your program and run it again.' : 'Bump! The robot hit something.',
              blocked: 'Blocked by a defender! Find a clear shot.',
              miss: 'Missed the goal! Face the goal before you shoot.',
              short: striker ? 'Your striker never scored. Add more steps or a shot!' : 'Not there yet. Add more steps!',
            }[result];
          }
        }, 380 * frames.length + extra + 200);
      });
      drawProg();
    }

    list();
    return () => timers.forEach(clearTimeout);
  }

  // Levels -------------------------------------------------------------------
  const ROBOT_LEVELS = [
    { name: 'First steps', dir: 'E', grid: ['P...*'], tip: 'Use ×3 then ⬆️ to move 3 times with fewer steps.' },
    { name: 'Turn the corner', dir: 'E', grid: ['P..#', '...#', '...*'] },
    { name: 'Around the rock', dir: 'E', grid: ['.....', 'P.#.*', '.....'] },
    { name: 'Hidden path', dir: 'S', grid: ['P#....', '.#.##.', '.#..#.', '.##.#.', '...*#.', '###...'] },
    { name: 'The long way', dir: 'N', grid: ['....#', '.##.#', '.#*.#', '.####', 'P....'] },
    { name: 'Zig zag', dir: 'S', grid: ['P#...', '.#.#.', '...#*'] },
    { name: 'Spiral', dir: 'E', grid: ['P....', '####.', '.*.#.', '.##..', '.....'] },
    { name: 'Mega maze', dir: 'E', grid: ['P.#...', '#.#.#.', '..#.#.', '.##.#.', '....#*'] },
  ];
  const STRIKER_LEVELS = [
    { name: 'First shot', dir: 'E', grid: ['......', 'P....G', '......'], tip: 'You are facing the goal. Just shoot!' },
    { name: 'Step up', dir: 'N', grid: ['.....G', 'P.....', '......'] },
    { name: 'Wing play', dir: 'E', grid: ['P.....', '......', '.....G', '......'] },
    { name: 'Wall of defenders', dir: 'N', grid: ['...#.G', '...#..', '...#..', 'P.....'] },
    { name: 'Counter attack', dir: 'W', grid: ['G.....#', '##.#...', '...#.#.', '.#...#P', '...#...'] },
    { name: 'Beat the defender', dir: 'E', grid: ['......', 'P..#.G', '......'] },
    { name: 'Through the gap', dir: 'E', grid: ['..#...', 'P.#..G', '......', '..#...'] },
    { name: 'Tiki-taka', dir: 'E', grid: ['P.#....', '..#.##.', '....#..', '###.#.#', '......G'] },
    { name: 'Cup final', dir: 'S', grid: ['P....', '..#..', '##...', '.....', 'G#...'] },
  ];

  return { mount, simulate, par, parse, expand, ROBOT_LEVELS, STRIKER_LEVELS };
})();
