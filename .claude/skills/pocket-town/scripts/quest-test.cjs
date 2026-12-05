// Star Quest test: menu, a bot that plays every Jump Quest world, the Brain Gym games, Calm Breath
// and the Focus Timer, plus phone layouts.
// Usage: NODE_PATH=<dir>/node_modules node quest-test.cjs [base-url] [screenshot-dir]
// base-url defaults to the live site and must end in "/". Screenshots are only saved when a folder is given.
// Exits with code 1 if any check fails or a page throws an error.
const { chromium, devices } = require('playwright');
const { answer, wrong, info } = require('./ask-helper.cjs');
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
        const box = document.querySelector('.jq-ask'), a = box && box.__ask;
        if (jq.state !== 'ask') { answering = false; return; }
        if (a && a.typed) {
          for (const ch of a.answer) box.querySelector(`.ask-pad button[data-k="${ch}"]`).click();
          box.querySelector('.ask-pad button[data-k="ok"]').click();
          setTimeout(tryNext, 400);
          return;
        }
        const b = a && [...box.querySelectorAll('.ask-c')].find((x) => x.dataset.c === a.answer && !x.disabled);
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
  await ctx.addInitScript(() => { if (!localStorage.getItem('hg-player')) localStorage.setItem('hg-player', 'maki'); });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  const stars = () => page.evaluate(() => window.__quest.stars());

  // Hub to Star Quest
  await page.goto(BASE);
  await page.click('[data-kid="maki"]');
  await page.click('[data-app="quest"]');
  await page.waitForSelector('.quest-tile');
  check('13 games on the Star Quest menu', (await page.locator('.quest-tile').count()) === 13);
  check('Groups: Adventure, Reading, Maths, then the rest', (await page.locator('.group-title').allTextContents()).join('|') === 'Adventure|Reading|Maths|Brain Gym|Code|Calm & Focus');
  check('breadcrumb Home › Star Quest', /Home.*Maki.*Star Quest/.test(await page.textContent('#crumbs')));
  check('grown-ups note says practice, not treatment', /not a treatment/.test(await page.textContent('.grown-ups')));
  await page.waitForTimeout(500);
  await shot(page, 'quest-menu');

  // Jump Quest: hero and world pickers, then the bot plays every world
  await page.click('[data-game="jump"]');
  await page.waitForSelector('.jq-hero');
  check('two heroes to pick', (await page.locator('.jq-hero').count()) === 2);
  check('5 worlds, only the first open', (await page.locator('.jq-level').count()) === 5
    && (await page.locator('.jq-level[disabled]').count()) === 4);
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
  check('progress saved: all worlds unlocked', (await page.evaluate(() => (JSON.parse(localStorage.getItem('quest-jump-progress')) || {}).unlocked)) === 5);

  // Leaving a game through the breadcrumb returns to the menu
  await page.click('#crumbs a[href="#"]');
  await page.waitForSelector('.quest-tile');
  check('breadcrumb goes back to the menu', (await page.locator('.quest-tile').count()) === 13);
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
  await page.goto(`${BASE}maki/quest/#memory`);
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
  await page.goto(`${BASE}maki/quest/#findit`);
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
  await page.goto(`${BASE}maki/quest/#breathe`);
  await page.click('.go-btn');
  await page.waitForTimeout(600);
  check('Calm Breath: bubble says breathe in', (await page.textContent('.br-word')) === 'Breathe in'
    && (await page.getAttribute('.br-bubble', 'class')).includes('grow'));
  await page.waitForTimeout(1500);
  await shot(page, 'quest-breathe');

  // Focus Timer: 5 minutes, counts down, pauses
  await page.goto(`${BASE}maki/quest/#timer`);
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

  // ---------- Reading ----------
  // Flash Words: read the flashed word, then pick it (play all 20 right)
  await page.goto(`${BASE}maki/quest/#flash`);
  await page.click('.go-btn');
  // Remember each flashed word the moment it appears (flashes get as short as 0.2 s)
  await page.evaluate(() => new MutationObserver(() => { const e = document.querySelector('.fw-word.show'); if (e) window.__flashed = e.textContent; })
    .observe(document.querySelector('.game-card'), { subtree: true, childList: true, characterData: true, attributes: true }));
  const flashBefore = await stars();
  for (let r = 0; r < 20; r++) {
    await page.waitForFunction((n) => document.querySelector('.rd-round')?.textContent === `Word ${n} / 20` && document.querySelector('.rd-opt'), r + 1, { timeout: 5000 });
    const w = await page.evaluate(() => window.__flashed);
    if (r === 0) await shot(page, 'quest-flash');
    if (r === 0) check('Flash Words: 4 look-alike choices, word hidden', (await page.locator('.rd-opt').count()) === 4 && (await page.textContent('.fw-word')) === '?');
    await page.click(`.rd-opt[data-w="${w}"]`);
    if (r === 0) {
      await page.waitForFunction(() => document.querySelector('.rd-round').textContent.startsWith('Word 2') && !document.querySelector('.rd-opt'));
      check('Flash Words: right answer makes the flash faster', (await page.textContent('.rd-speed')) === '⚡ 840 ms');
    }
  }
  await page.waitForSelector('.game-card .result');
  check('Flash Words: 20 right gives 3 stars', /20<\/b> of 20|20 of 20/.test(await page.innerHTML('.game-card .result')) && (await stars()) === flashBefore + 3);

  // True or Silly: answer using the game's own sentence lists, check scoring and the 60 s clock
  await page.goto(`${BASE}maki/quest/#truesilly`);
  await page.click('.go-btn');
  for (let k = 0; k < 8; k++) {
    await page.waitForSelector('.ts-sentence.show');
    const isTrue = await page.evaluate(() => Reading.TRUE.includes(document.querySelector('.ts-sentence').textContent));
    await page.click(isTrue ? '.ts-btn.yes' : '.ts-btn.no');
  }
  await page.waitForTimeout(300);
  check('True or Silly: right answers are counted', /✅ 8\s+✗ 0/.test(await page.textContent('.ts-score')));
  check('True or Silly: 60 second clock runs', /⏱️ (5\d|60) s/.test(await page.textContent('.ts-time')));
  await shot(page, 'quest-truesilly');

  // Fill the Gap: a wrong word is marked, the right word fills the gap; finish all 10
  await page.goto(`${BASE}maki/quest/#gap`);
  await page.click('.go-btn');
  const gapBefore = await stars();
  for (let k = 0; k < 10; k++) {
    await page.waitForFunction((n) => document.querySelector('.rd-round')?.textContent === `Sentence ${n} / 10`, k + 1);
    const ans = await page.evaluate(() => { const t = document.querySelector('.gap-sentence').textContent; const g = Reading.GAPS.find((x) => t === x[0].replace('___', '______')); return g && g[1]; });
    if (k === 0) {
      check('Fill the Gap: sentence found in the word list', !!ans);
      await shot(page, 'quest-gap');
    }
    await page.click(`.rd-opt:text-is("${ans}")`);
  }
  await page.waitForSelector('.game-card .result');
  check('Fill the Gap: 10 first-try answers give 3 stars', (await stars()) === gapBefore + 3);
  // No guessing: two wrong words swap in a new sentence
  await page.click('.go-btn');
  await page.waitForSelector('.rd-opt');
  const s1 = await page.textContent('.gap-sentence');
  const gapAns = await page.evaluate(() => { const t = document.querySelector('.gap-sentence').textContent; return Reading.GAPS.find((x) => t === x[0].replace('___', '______'))[1]; });
  for (let k = 0; k < 2; k++) await page.click(`.rd-opt:not([disabled]):not(:text-is("${gapAns}")) >> nth=0`);
  check('Fill the Gap: 2 wrong words say No guessing', /No guessing/.test(await page.textContent('.game-card .sg-msg')));
  await page.waitForTimeout(2300);
  check('…and show a new sentence', (await page.textContent('.gap-sentence')) !== s1 && (await page.textContent('.rd-round')) === 'Sentence 1 / 10');

  // Robot Path (Code): level 1 solved with the fewest steps gives 3 stars
  await page.goto(`${BASE}maki/quest/`);
  await page.goto(`${BASE}maki/quest/#robot`);
  await page.waitForSelector('.cd-level');
  check('Robot Path: 8 levels', (await page.locator('.cd-level').count()) === 8);
  await page.click('.cd-level[data-i="0"]');
  const plan = await page.evaluate(() => Coder.par(Coder.ROBOT_LEVELS[0], 'robot'));
  check('Robot Path: level 1 par is 4', plan === 4, String(plan));
  const robotBefore = await stars();
  for (let k = 0; k < 4; k++) await page.click('.cd-cmd[data-k="F"]');
  await shot(page, 'quest-robot');
  await page.click('.cd-run');
  await page.waitForSelector('.cd-next:not([hidden])', { timeout: 15000 }).catch(() => {});
  check('Robot Path: 4 steps forward reaches the star for 3 stars', (await stars()) === robotBefore + 3, await page.textContent('.cd-msg'));

  // Story Time: list, read, words-per-minute, 3 questions, saved best
  await page.goto(`${BASE}maki/quest/#story`);
  check('Story Time: 12 stories to choose', (await page.locator('.story-pick').count()) === 12);
  await shot(page, 'quest-story-list');
  await page.click('.story-pick[data-story="bees"]');
  await page.waitForSelector('.story-text .w');
  await page.click('.story-text .w >> nth=3');
  check('Story Time: tapping a word marks it (and says it)', await page.isVisible('.story-text .w.heard'));
  await shot(page, 'quest-story-read');
  check('Story Time: "done" waits so she has to read', await page.isDisabled('.st-done'));
  await page.waitForSelector('.st-done:not([disabled])', { timeout: 25000 });
  await page.click('.st-done');
  for (let k = 0; k < 3; k++) {
    await page.waitForFunction((n) => (document.querySelector('.game-card .sg-top')?.textContent || '').includes(`Question ${n} / 3`), k + 1);
    const ans = await page.evaluate(() => { const q = document.querySelector('.st-q').textContent; return Reading.STORIES.find((s) => s.id === 'bees').q.find((x) => x[0] === q)[1]; });
    if (k === 0) await shot(page, 'quest-story-question');
    await page.click(`.rd-opt:text-is("${ans}")`);
  }
  await page.waitForSelector('.game-card .result');
  const res = await page.textContent('.game-card');
  check('Story Time: 3 of 3 and a words-per-minute speed', /3 of 3/.test(res) && /\d+ words per minute/.test(res), res.match(/\d+ words per minute/)?.[0]);
  await shot(page, 'quest-story-done');
  await page.click('.st-more');
  // Reading guide: words light up one at a time at the chosen speed
  await page.click('.pace[data-pace="200"]');
  await page.click('.story-pick[data-story="moon"]');
  await page.waitForSelector('.story-text.paced .w.on');
  const at1 = await page.evaluate(() => [...document.querySelectorAll('.story-text .w')].findIndex((w) => w.classList.contains('on')));
  await page.waitForTimeout(1300);
  const at2 = await page.evaluate(() => [...document.querySelectorAll('.story-text .w')].findIndex((w) => w.classList.contains('on')));
  check('Reading guide moves about 200 words a minute', at2 - at1 >= 3 && at2 - at1 <= 6, `${at1} → ${at2}`);
  await shot(page, 'quest-story-pacer');
  await page.goto(`${BASE}maki/quest/`);
  await page.goto(`${BASE}maki/quest/#story`);
  await page.click('.pace[data-pace="0"]');
  check('Story Time: best result shown on the list', /⭐⭐⭐ · \d+ words\/min/.test(await page.textContent('.story-pick[data-story="bees"]')));

  // Spelling Bee: type the word; 2 wrong spellings → No guessing + a new word
  await page.goto(`${BASE}maki/quest/`);
  await page.goto(`${BASE}maki/quest/#spell`);
  await page.click('.go-btn');
  for (let k = 0; k < 10; k++) {
    await page.waitForFunction((n) => document.querySelector('.sb-round')?.textContent === `Word ${n} / 10` && !document.querySelector('.sb-typed.right'), k + 1);
    let w = await page.evaluate(() => document.querySelector('.sb-card').__sb.word);
    if (k === 0) {
      check('Spelling Bee: letter boxes match the word', (await page.locator('.sb-typed span').count()) === w.length);
      check('Spelling Bee: the sentence hides the word', !(await page.textContent('.sb-sentence')).toLowerCase().includes(w));
      for (const bad of ['zzq', 'qqz']) { await page.keyboard.type(bad); await page.keyboard.press('Enter'); await page.waitForTimeout(150); }
      check('Spelling Bee: 2 wrong spellings say No guessing', /No guessing/.test(await page.textContent('.sb-msg')));
      await shot(page, 'quest-spell-noguess');
      await page.waitForFunction((old) => document.querySelector('.sb-card').__sb.word !== old, w, { timeout: 5000 });
      check('…and give a new word, still word 1', (await page.textContent('.sb-round')) === 'Word 1 / 10');
      w = await page.evaluate(() => document.querySelector('.sb-card').__sb.word);
      for (const ch of w) await page.click(`.sb-keys button[data-k="${ch}"]`);
      await shot(page, 'quest-spell');
      await page.click('.sb-keys button[data-k="ok"]');
    } else { await page.keyboard.type(w); await page.keyboard.press('Enter'); }
  }
  await page.waitForSelector('.game-card .result');
  check('Spelling Bee: 9 of 10 first time (one was swapped)', /9\s*of 10/.test(await page.textContent('.game-card .result')));

  // Times Tables: Learn (dots + skip counting) → Practise (ladder, no guessing) → Challenge (mastery saved)
  await page.goto(`${BASE}maki/quest/`);
  await page.goto(`${BASE}maki/quest/#times`);
  check('Times Tables: tables 2–12 plus Mix', (await page.locator('.mt-table').count()) === 12);
  await page.click('.mt-griddoc summary');
  await page.click('.mt-cell[data-a="6"][data-b="7"]');
  check('Times Grid: tapping 6×7 shows 42 and lights a 6 by 7 area', /6 × 7 = 42/.test(await page.textContent('.mt-gridsay')) && (await page.locator('.mt-cell.area').count()) === 42);
  await shot(page, 'quest-times-home');
  await page.click('.mt-table[data-n="7"]');
  check('Times Tables: the 7 table has a trick', /5, 6, 7, 8/.test(await page.textContent('.mt-tip')));
  await page.click('.mt-steps button[data-s="learn"]');
  for (let k = 1; k < 6; k++) await page.click('.mt-next');
  check('Learn: 7 × 6 = 42 with 6 rows of 7 dots', /7 × 6 = 42/.test(await page.textContent('.mt-eq')) && (await page.locator('.mt-row').count()) === 6 && (await page.locator('.mt-row:first-child i').count()) === 7);
  check('Learn: skip counting 7 … 42', (await page.textContent('.mt-skip')).startsWith('7142128354'));
  await shot(page, 'quest-times-learn');
  for (let k = 6; k < 10; k++) await page.click('.mt-next');
  await page.click('.mt-next'); // "Now practise"
  for (let k = 0; k < 10; k++) {
    if (k === 2) {
      const a = await wrong(page, '.mt-ask'); await page.waitForTimeout(150); await wrong(page, '.mt-ask');
      check('Practise: 2 wrong answers say No guessing', /No guessing/.test(await page.textContent('.mt-ask .ask-fb')));
      await page.waitForFunction((q) => { const x = document.querySelector('.mt-ask.ask'); return x && x.__ask && x.querySelector('.ask-q').textContent !== q; }, a.q, { timeout: 5000 });
      check('…and jump to a different fact', (await info(page, '.mt-ask')).q !== a.q);
    }
    await answer(page, '.mt-ask');
    await page.waitForFunction((n) => document.querySelectorAll('.mt-ladder li.done').length === n, k + 1);
  }
  await page.waitForSelector('.mt-ask .result');
  check('Practise: ladder full, 9 of 10 first time', /Ladder full! 9 of 10/.test(await page.textContent('.mt-ask .result')));
  await page.click('.mt-ask .go-btn');
  for (let k = 0; k < 10; k++) {
    await page.waitForFunction((n) => (document.querySelector('.mt-count') || {}).textContent === `Fact ${n} / 10`, k + 1);
    await answer(page, '.mt-ask');
  }
  await page.waitForSelector('.mt-master');
  check('Challenge: 10 of 10 masters the 7 table', (await page.evaluate(() => localStorage.getItem('quest-times-7'))) === '3');
  await shot(page, 'quest-times-mastered');
  await page.click('.mt-back');
  await page.click('.mt-back');
  check('Times Tables: mastered table shows 3 stars', /⭐⭐⭐/.test(await page.textContent('.mt-table[data-n="7"]')));

  // Daily time limit: 20 minutes per game a day (Calm Breath and Focus Timer don't count)
  await page.evaluate(() => { const d = new Date(), date = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    localStorage.setItem('playtime', JSON.stringify({ date, used: { 'maki:findit': 1200, 'maki:gap': 600 } })); });
  await page.goto(`${BASE}maki/quest/`);
  check('Time limit: used-up game is greyed out with a lock', /pt-locked/.test(await page.getAttribute('[data-game="findit"]', 'class')) && /tomorrow/.test(await page.textContent('[data-game="findit"]')));
  check('Time limit: minutes left on a played game', /10 min left/.test(await page.textContent('[data-game="gap"]')));
  check('Time limit: calm games have no limit', !(await page.textContent('[data-game="breathe"]')).includes('min left'));
  await page.click('[data-game="findit"]');
  check('Time limit: opening it shows the time-for-something-new card', await page.isVisible('.pt-lock') && /Find It opens again tomorrow/.test(await page.textContent('.pt-lock')));
  await shot(page, 'quest-timelock');
  await page.click('.pt-lock button');
  check('…and the button goes back to the menu', (await page.locator('.quest-tile').count()) === 13);
  await page.evaluate(() => localStorage.setItem('playtime-limit', '3'));
  await page.goto(`${BASE}maki/quest/#memory`);
  for (let i = 0; i < 9 && !(await page.isVisible('.pt-lock')); i++) { await page.mouse.click(5, 400); await page.waitForTimeout(500); }
  check('Time limit: the card appears while playing when time runs out', await page.isVisible('.pt-lock'));
  await page.goto(`${BASE}maki/town/`);
  for (let i = 0; i < 9 && !(await page.isVisible('.pt-lock')); i++) { await page.mouse.click(5, 400); await page.waitForTimeout(500); }
  check('Time limit: Pocket Town locks too', await page.isVisible('.pt-lock'));
  await page.goto(`${BASE}maki/`);
  check('Time limit: Maki page shows Pocket Town locked', /pt-locked/.test(await page.getAttribute('[data-app="town"]', 'class')));
  await page.evaluate(() => { localStorage.removeItem('playtime-limit'); localStorage.removeItem('playtime'); });

  // Daily Mission: 3 games picked for today; doing all 3 gives +3 stars and starts a streak
  await page.evaluate(() => { localStorage.removeItem('quest-mission'); localStorage.removeItem('quest-streak'); });
  await page.goto(`${BASE}maki/quest/`);
  await page.waitForSelector('.m-item');
  const ids = await page.$$eval('.m-item', (a) => a.map((x) => x.dataset.mission));
  const groups = await page.evaluate((list) => list.map((id) => window.__quest.GAMES.find((g) => g.id === id).group), ids);
  check('Mission: 3 different games, starting with reading and a Brain Gym game', ids.length === 3 && new Set(ids).size === 3 && groups[0] === 'Reading' && groups[1] === 'Brain Gym', ids.join(','));
  await shot(page, 'quest-mission');
  const before = await stars();
  for (const id of ids) {
    await page.goto(`${BASE}maki/quest/#${id}`);
    await page.evaluate(() => window.__quest.award(1, 'test'));
  }
  await page.waitForTimeout(2800);
  check('Mission: all 3 done gives +3 bonus stars', (await stars()) === before + 6);
  await page.goto(`${BASE}maki/quest/`);
  check('Mission: shows complete and a 1-day streak', /Mission complete/.test(await page.textContent('.mission')) && /🔥 1 day in a row/.test(await page.textContent('.m-streak')));
  await ctx.close();

  // Phones: menu, a game card and Jump Quest fit with no sideways scroll
  for (const [name, dev] of [['iphone-portrait', devices['iPhone 13']], ['iphone-landscape', devices['iPhone 13 landscape']]]) {
    const c = await browser.newContext({ ...dev });
    await c.addInitScript(quiet);
    await c.addInitScript(() => { if (!localStorage.getItem('hg-player')) localStorage.setItem('hg-player', 'maki'); });
    const p = await c.newPage();
    p.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
    const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    await p.goto(`${BASE}maki/quest/`);
    await p.waitForTimeout(600);
    await shot(p, `${name}-quest-menu`);
    check(`${name}: menu has no sideways scroll`, !(await wide()));
    await p.goto(`${BASE}maki/quest/#stopgo`);
    await p.waitForTimeout(400);
    await shot(p, `${name}-quest-stopgo`);
    check(`${name}: Stop & Go has no sideways scroll`, !(await wide()));
    await p.goto(`${BASE}maki/quest/#story`);
    await p.click('.story-pick[data-story="lighthouse"]');
    await p.waitForTimeout(400);
    await shot(p, `${name}-quest-story`);
    check(`${name}: Story Time has no sideways scroll`, !(await wide()));
    await p.goto(`${BASE}maki/quest/#truesilly`);
    await p.click('.go-btn');
    await p.waitForTimeout(400);
    await shot(p, `${name}-quest-truesilly`);
    const fit = await p.evaluate(() => [...document.querySelectorAll('.ts-btn')].every((b) => b.getBoundingClientRect().bottom <= innerHeight + 1));
    check(`${name}: True or Silly buttons fit on screen`, fit);
    await p.goto(`${BASE}maki/quest/#spell`);
    await p.click('.go-btn');
    await p.waitForTimeout(400);
    const kb = await p.evaluate(() => { const card = document.querySelector('.game-card').getBoundingClientRect(); return [...document.querySelectorAll('.sb-keys button')].every((b) => b.getBoundingClientRect().right <= card.right + 1); });
    check(`${name}: Spelling Bee keyboard stays inside the card`, kb && !(await wide()));
    await shot(p, `${name}-quest-spell`);
    for (const [url, act, label] of [['#times', null, 'Times Tables'], ['#times', '.mt-table[data-n="8"]', 'Times table page'], ['#times', 'learn', 'Times Learn']]) {
      await p.goto(`${BASE}maki/quest/`);
      await p.goto(`${BASE}maki/quest/${url}`);
      if (act === 'learn') { await p.click('.mt-table[data-n="12"]'); await p.click('.mt-steps button[data-s="learn"]'); for (let k = 0; k < 9; k++) await p.click('.mt-next'); } else if (act) await p.click(act);
      await p.waitForTimeout(300);
      check(`${name}: ${label} has no sideways scroll`, !(await wide()));
      await shot(p, `${name}-quest-${label.replace(/\W+/g, '-').toLowerCase()}`);
    }
    await p.goto(`${BASE}maki/quest/#jump`);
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
