// Star Quest test: menu, a bot that plays every Jump Quest world, the Brain Gym games, Calm Breath
// and the Focus Timer, plus phone layouts.
// Usage: NODE_PATH=<dir>/node_modules node quest-test.cjs [base-url] [screenshot-dir]
// base-url defaults to the live site and must end in "/". Screenshots are only saved when a folder is given.
// Exits with code 1 if any check fails or a page throws an error.
const { chromium, devices } = require('playwright');
const BASE = process.argv[2] || 'https://birr1979.github.io/Home_game/';
const OUT = process.argv[3];

const quiet = () => {
  const fakeSpeech = { speak(u) { setTimeout(() => u.onend && u.onend(), 50); }, cancel() {}, getVoices: () => [], addEventListener() {} };
  Object.defineProperty(window, 'speechSynthesis', { value: fakeSpeech });
};

// Runs inside the page: holds right, jumps over pits, walls and blobs, answers gate questions.
function startBot() {
  const T = 48;
  const root = document.querySelector('#view');
  const key = (code, down) => dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
  let lastX = 0, stuckFor = 0, jumpUntil = 0, holding = false, answering = false;
  window.__bot = setInterval(() => {
    const jq = root.__jq;
    if (!jq) return;
    if (jq.state === 'ask' && !answering) {
      answering = true;
      const tryNext = () => {
        const b = [...document.querySelectorAll('.jq-choice:not([disabled]):not(.wrong)')].find((x) => !x.classList.contains('right'));
        if (jq.state !== 'ask' || document.querySelector('.jq-choice.right')) { answering = false; return; }
        if (b) b.click();
        setTimeout(tryNext, 150);
      };
      tryNext();
      return;
    }
    if (jq.state !== 'play') return;
    const p = jq.player, L = jq.level, now = performance.now();
    const solid = (c, r) => c >= 0 && c < L.W && r >= 0 && r < 11 && '#BGS'.includes(L.grid[r][c]) && L.grid[r][c] !== ' ';
    key('ArrowRight', true);
    const front = Math.floor((p.x + p.w + 14) / T);
    const pit = p.ground && !solid(front, 9) && !solid(front, 8);
    const ahead = Math.floor((p.x + p.w + 6) / T);
    let wall = false;
    for (let r = Math.floor(p.y / T); r <= Math.floor((p.y + p.h - 1) / T); r++) if (solid(ahead, r) && L.grid[r][ahead] !== 'G') wall = true;
    const blob = L.enemies.some((e) => e.alive && e.x - (p.x + p.w) > -10 && e.x - (p.x + p.w) < 110 && Math.abs(e.y - (p.y + p.h - e.h)) < 40);
    stuckFor = Math.abs(p.x - lastX) < 0.5 ? stuckFor + 1 : 0;
    lastX = p.x;
    if (holding && now > jumpUntil) { key('Space', false); holding = false; } // let go so the next press counts
    else if (!holding && p.ground && (pit || wall || blob || stuckFor > 12)) {
      key('Space', true); holding = true; jumpUntil = now + 420; stuckFor = 0;
    }
  }, 30);
}

(async () => {
  let browser;
  try { browser = await chromium.launch({ channel: 'msedge' }); } catch (_) { browser = await chromium.launch(); }
  const results = [];
  const check = (name, ok, note = '') => results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${note ? `  (${note})` : ''}`);
  const errors = [];
  const shot = async (p, name) => { if (OUT) await p.screenshot({ path: `${OUT}/${name}.png` }); };

  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(quiet);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  const stars = () => page.evaluate(() => window.__quest.stars());

  // Hub to Star Quest
  await page.goto(BASE);
  await page.click('[data-game="quest"]');
  await page.waitForSelector('.quest-tile');
  check('6 games on the Star Quest menu', (await page.locator('.quest-tile').count()) === 6);
  check('breadcrumb Home › Star Quest', /Home.*Star Quest/.test(await page.textContent('#crumbs')));
  check('grown-ups note says practice, not treatment', /not a treatment/.test(await page.textContent('.grown-ups')));
  await page.waitForTimeout(500);
  await shot(page, 'quest-menu');

  // Jump Quest: hero and world pickers, then the bot plays every world
  await page.click('[data-game="jump"]');
  await page.waitForSelector('.jq-hero');
  check('two heroes to pick', (await page.locator('.jq-hero').count()) === 2);
  check('4 worlds, only the first open', (await page.locator('.jq-level').count()) === 4
    && (await page.locator('.jq-level[disabled]').count()) === 3);
  check('breadcrumb Home › Star Quest › Jump Quest', /Star Quest.*Jump Quest/.test(await page.textContent('#crumbs')));
  await page.click('.jq-hero[data-hero="jade"]');
  await shot(page, 'quest-jump-menu');
  await page.evaluate(startBot);
  const names = await page.evaluate(() => JumpQuest.LEVELS.map((l) => l.name));
  for (let i = 0; i < names.length; i++) {
    const before = await stars();
    if (i === 0) await page.click('.jq-level[data-level="0"]');
    else await page.click('[data-act="next"]');
    await page.waitForFunction(() => document.querySelector('#view').__jq.state === 'play');
    if (i === 0) { await page.waitForTimeout(1500); await shot(page, 'quest-jump-play'); }
    let asked = false;
    const t0 = Date.now();
    while (Date.now() - t0 < 120000) {
      const s = await page.evaluate(() => document.querySelector('#view').__jq.state);
      if (s === 'ask' && !asked) { asked = true; if (i === 0) await shot(page, 'quest-jump-gate'); }
      if (s === 'done') break;
      await page.waitForTimeout(250);
    }
    const info = await page.evaluate(() => { const j = document.querySelector('#view').__jq; return { state: j.state, x: Math.round(j.player.x / 48), asked: j.stats.asked, gates: j.level.gates.length }; });
    check(`bot finishes ${names[i]}`, info.state === 'done', `state ${info.state}, column ${info.x}`);
    check(`${names[i]}: every gate asked a question`, info.asked >= info.gates, `${info.asked}/${info.gates}`);
    check(`${names[i]}: stars awarded`, (await stars()) > before);
    if (i === 0) await shot(page, 'quest-jump-done');
    if (info.state !== 'done') break;
  }
  await page.evaluate(() => clearInterval(window.__bot));
  check('progress saved: all worlds unlocked', (await page.evaluate(() => (JSON.parse(localStorage.getItem('quest-jump-progress')) || {}).unlocked)) === 4);

  // Leaving a game through the breadcrumb returns to the menu
  await page.click('#crumbs a[href="#"]');
  await page.waitForSelector('.quest-tile');
  check('breadcrumb goes back to the menu', (await page.locator('.quest-tile').count()) === 6);
  const have = await stars(), badgeCount = await page.locator('.badges span:not(.none)').count();
  check('badges match the stars earned', have >= 5 ? badgeCount >= 1 : badgeCount === 0 && /more ⭐ for/.test(await page.textContent('.next')), `${have} stars, ${badgeCount} badges`);

  // Stop & Go
  await page.click('[data-game="stopgo"]');
  await page.click('.go-btn');
  await page.waitForFunction(() => /⭐|🛑/.test(document.querySelector('.sg-item')?.textContent || ''), null, { timeout: 5000 });
  await page.dispatchEvent('.sg-pad', 'pointerdown');
  check('Stop & Go: tapping scores', /⭐ 1|🛑/.test(await page.textContent('.sg-score')) && /Nice|Oops/.test(await page.textContent('.sg-msg')));
  check('Stop & Go: turn counter', /Turn \d+ \/ 30/.test(await page.textContent('.sg-turn')));
  await shot(page, 'quest-stopgo');

  // Memory Lights: copy the first pattern by watching which pad lights up
  await page.goto(`${BASE}quest/#memory`);
  await page.click('.go-btn');
  check('Memory Lights: 4 pads', (await page.locator('.ml-pad').count()) === 4);
  const lit = await page.waitForFunction(() => { const p = document.querySelector('.ml-pad.lit'); return p && p.dataset.i; }, null, { timeout: 3000 });
  const which = await lit.jsonValue();
  await page.waitForFunction(() => /Your turn/.test(document.querySelector('.ml-msg').textContent));
  await page.dispatchEvent(`.ml-pad[data-i="${which}"]`, 'pointerdown');
  await page.waitForTimeout(100);
  check('Memory Lights: copying the pattern works', /Yes/.test(await page.textContent('.ml-msg')));
  await shot(page, 'quest-memory');

  // Find It: find the different one in all 10 rounds
  await page.goto(`${BASE}quest/#findit`);
  await page.click('.go-btn');
  const findBefore = await stars();
  for (let r = 0; r < 10; r++) {
    await page.waitForFunction((n) => (document.querySelector('.fi-round')?.textContent || '') === `Round ${n} / 10`, r + 1);
    if (r === 4) await shot(page, 'quest-findit');
    await page.evaluate(() => {
      const cells = [...document.querySelectorAll('.fi-cell')];
      const count = {}; cells.forEach((c) => { count[c.textContent] = (count[c.textContent] || 0) + 1; });
      cells.find((c) => count[c.textContent] === 1).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    });
  }
  await page.waitForSelector('.game-card .result');
  check('Find It: 10 rounds done with 3 stars', /0<\/b> wrong|0 wrong/.test(await page.textContent('.game-card .result')) && (await stars()) === findBefore + 3);

  // Calm Breath starts and the bubble grows
  await page.goto(`${BASE}quest/#breathe`);
  await page.click('.go-btn');
  await page.waitForTimeout(600);
  check('Calm Breath: bubble says breathe in', (await page.textContent('.br-word')) === 'Breathe in'
    && (await page.getAttribute('.br-bubble', 'class')).includes('grow'));
  await page.waitForTimeout(1500);
  await shot(page, 'quest-breathe');

  // Focus Timer: 5 minutes, counts down, pauses
  await page.goto(`${BASE}quest/#timer`);
  await page.fill('.ft-task', 'Reading');
  await page.click('.ft-min[data-m="5"]');
  check('Focus Timer: shows 5:00', (await page.textContent('.ft-time')) === '5:00');
  check('Focus Timer: shows the task', /Reading/.test(await page.textContent('.game-card h2')));
  await page.waitForTimeout(1600);
  const ticking = await page.textContent('.ft-time');
  check('Focus Timer: counts down', ticking !== '5:00', ticking);
  await page.click('.ft-pause');
  const held = await page.textContent('.ft-time');
  await page.waitForTimeout(1300);
  check('Focus Timer: pause holds the time', (await page.textContent('.ft-time')) === held && (await page.textContent('.ft-pause')) === 'Keep going');
  await shot(page, 'quest-timer');
  await ctx.close();

  // Phones: menu, a game card and Jump Quest fit with no sideways scroll
  for (const [name, dev] of [['iphone-portrait', devices['iPhone 13']], ['iphone-landscape', devices['iPhone 13 landscape']]]) {
    const c = await browser.newContext({ ...dev });
    await c.addInitScript(quiet);
    const p = await c.newPage();
    p.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
    const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    await p.goto(`${BASE}quest/`);
    await p.waitForTimeout(600);
    await shot(p, `${name}-quest-menu`);
    check(`${name}: menu has no sideways scroll`, !(await wide()));
    await p.goto(`${BASE}quest/#stopgo`);
    await p.waitForTimeout(400);
    await shot(p, `${name}-quest-stopgo`);
    check(`${name}: Stop & Go has no sideways scroll`, !(await wide()));
    await p.goto(`${BASE}quest/#jump`);
    await p.waitForSelector('.jq-hero');
    await p.waitForTimeout(400);
    await shot(p, `${name}-quest-jump-menu`);
    await p.tap('.jq-level[data-level="0"]');
    await p.waitForTimeout(1200);
    await shot(p, `${name}-quest-jump-play`);
    const btns = await p.evaluate(() => [...document.querySelectorAll('.jq-btn')].map((b) => { const r = b.getBoundingClientRect(); return r.width >= 44 && r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1; }));
    check(`${name}: 3 touch buttons on screen, big enough`, btns.length === 3 && btns.every(Boolean));
    check(`${name}: Jump Quest has no sideways scroll`, !(await wide()));
    // Touch the right button: the hero runs
    const x0 = await p.evaluate(() => document.querySelector('#view').__jq.player.x);
    await p.dispatchEvent('.jq-btn[data-k="right"]', 'pointerdown');
    await p.waitForTimeout(700);
    await p.dispatchEvent('.jq-btn[data-k="right"]', 'pointerup');
    check(`${name}: touch ▶ makes the hero run`, (await p.evaluate(() => document.querySelector('#view').__jq.player.x)) > x0 + 50);
    await c.close();
  }

  check('no page errors', errors.length === 0, errors.join(' | '));
  console.log(`Star Quest test: ${BASE}`);
  console.log(results.join('\n'));
  await browser.close();
  process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
