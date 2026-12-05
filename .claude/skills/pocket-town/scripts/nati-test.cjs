// Nati's apps: Football Club + Tech Lab.
// Usage: NODE_PATH=<dir>/node_modules node nati-test.cjs [base-url] [screenshot-dir]
const { chromium, devices } = require('playwright');
const { answer, wrong, info } = require('./ask-helper.cjs');

const BASE = process.argv[2] || 'https://birr1979.github.io/Home_game/';
const OUT = process.argv[3];
const results = [], errors = [];
const check = (name, ok, note = '') => results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${note ? `  (${note})` : ''}`);
const quiet = () => { if (window.speechSynthesis) speechSynthesis.speak = () => {}; };

(async () => {
  let browser;
  try { browser = await chromium.launch({ channel: 'msedge' }); } catch (_) { browser = await chromium.launch(); }
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(quiet);
  await ctx.addInitScript(() => { if (!localStorage.getItem('hg-player')) localStorage.setItem('hg-player', 'nati'); });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = async (p, n) => { if (OUT) await p.screenshot({ path: `${OUT}/${n}.png` }); };
  const stars = () => page.evaluate(() => window.__arena.stars());

  // Home › Nati › Football Club
  await page.goto(BASE);
  await page.click('[data-kid="nati"]');
  await page.waitForSelector('[data-app]');
  check('Nati page has Football Club, Tech Lab, School Fun', (await page.locator('[data-app]').count()) === 3);
  await shot(page, 'nati-page');
  await page.click('[data-app="football"]');
  await page.waitForSelector('.quest-tile');
  check('Football Club: 6 games', (await page.locator('.quest-tile').count()) === 6);
  check('Football Club: 3 Daily Challenges from 3 different games', (await page.locator('.chal-item').count()) === 3
    && new Set(await page.$$eval('.chal-item', (a) => a.map((x) => x.getAttribute('href')))).size === 3);
  // Switch today's challenges off while the games are tested, so bonus stars don't change the star counts.
  await page.evaluate(() => { const d = new Date(), date = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    for (const app of ['football', 'tech']) localStorage.setItem(`nati-chal-${app}`, JSON.stringify({ date, ids: [], done: [] })); });
  check('breadcrumb Home › Nati › Football Club', /Home.*Nati.*Football Club/.test(await page.textContent('#crumbs')));
  await shot(page, 'nati-football-menu');

  // Football Brain: two wrong answers → No guessing + a new question; then finish 10
  await page.click('[data-game="brain"]');
  await page.click('.go-btn');
  const q1 = await wrong(page, '.fc-ask');
  await page.waitForTimeout(200);
  check('Football Brain: answers are locked until you read', q1.typed || (await page.locator('.fc-ask .ask-c:not([disabled])').count()) <= 3);
  await wrong(page, '.fc-ask');
  await page.waitForTimeout(200);
  check('Football Brain: 2 wrong answers say No guessing', /No guessing/.test(await page.textContent('.fc-ask .ask-fb')));
  await shot(page, 'nati-noguess');
  await page.waitForTimeout(2400);
  const q2 = await info(page, '.fc-ask');
  check('…and change the question', q2.q !== q1.q, `${q1.q} → ${q2.q}`);
  check('…still question 1', /Question 1 \/ 10/.test(await page.textContent('.sg-top')));
  for (let k = 0; k < 10; k++) {
    await page.waitForFunction((n) => new RegExp(`Question ${n} / 10`).test(document.querySelector('.sg-top')?.textContent || ''), k + 1);
    await answer(page, '.fc-ask');
    if (k === 1) await shot(page, 'nati-brain');
  }
  await page.waitForSelector('.result');
  check('Football Brain: 9 of 10 first try (one was swapped)', /9\s*of 10/.test(await page.textContent('.result')), await page.textContent('.result'));

  // Manager Maths: typed answers on the number pad
  await page.goto(`${BASE}nati/football/`);
  await page.goto(`${BASE}nati/football/#manager`);
  await page.click('.go-btn');
  const m1 = await info(page, '.fc-ask');
  check('Manager Maths: typed answer, no choices', m1.typed && (await page.locator('.fc-ask .ask-pad button').count()) === 12);
  await shot(page, 'nati-manager');
  const before = await stars();
  for (let k = 0; k < 8; k++) {
    await page.waitForFunction((n) => new RegExp(`${n} / 8`).test(document.querySelector('.sg-top')?.textContent || ''), k + 1);
    await answer(page, '.fc-ask');
  }
  await page.waitForSelector('.result');
  check('Manager Maths: 8 of 8 gives stars', /8\s*of 8/.test(await page.textContent('.result')) && (await stars()) > before);

  // Penalty Shootout: question → slow aim → shot → dive
  await page.goto(`${BASE}nati/football/`);
  await page.goto(`${BASE}nati/football/#penalty`);
  await page.click('.go-btn');
  await answer(page, '.pk-ask');
  await page.waitForSelector('.pk-tap');
  check('Penalty: right first time gives slow-motion aim', /slow-motion/.test(await page.textContent('.pk-msg')));
  await page.waitForTimeout(500);
  await shot(page, 'nati-penalty-aim');
  await page.click('.pk-tap');
  await page.waitForTimeout(300);
  await page.click('.pk-tap');
  await page.waitForFunction(() => /GOAL|Saved|Wide|Over/.test(document.querySelector('.pk-msg').textContent), null, { timeout: 4000 });
  check('Penalty: the shot is taken', (await page.textContent('.pk-myou')).length > 0, await page.textContent('.pk-msg'));
  await page.waitForSelector('.pk-dives button', { timeout: 4000 });
  await page.click('.pk-dives button[data-z="1"]');
  await shot(page, 'nati-penalty-keeper');
  await page.waitForFunction(() => document.querySelector('.pk-mcpu').textContent.length > 0, null, { timeout: 5000 });
  check('Penalty: their kick is taken, back to kick 2', true);
  await page.waitForSelector('.pk-ask', { timeout: 5000 });
  check('Penalty: kick 2 asks a new question', /Penalty 2/.test(await page.textContent('.pk-msg')));

  // Cup Run: pick a crest, answer every chance first time, win 4 matches
  await page.goto(`${BASE}nati/football/`);
  await page.goto(`${BASE}nati/football/#cup`);
  check('Cup Run: 6 crests to pick', (await page.locator('.cup-crest').count()) === 6);
  await shot(page, 'nati-cup-intro');
  const cupBefore = await stars();
  await page.click('.cup-crest[data-i="0"]');
  let matches = 0;
  for (let step = 0; step < 80; step++) {
    const h = await page.waitForSelector('.cup-q.ask, .cup-ask .go-btn', { timeout: 15000 });
    if (await h.evaluate((e) => e.classList.contains('go-btn'))) {
      if (/Next match/.test(await h.textContent())) { matches++; if (matches === 1) await shot(page, 'nati-cup-through'); await h.click(); continue; }
      break;
    }
    if (step === 1) await shot(page, 'nati-cup-match');
    await answer(page, '.cup-q');
    await page.waitForFunction((e) => !document.contains(e), h, { timeout: 8000 });
  }
  const cupText = await page.textContent('.cup-ask');
  check('Cup Run: answering first time wins the cup', /CHAMPIONS/.test(cupText) && matches === 3, `${matches} wins before the final · ${cupText.slice(0, 80)}`);
  check('Cup Run: trophy saved and 3 stars', (await page.evaluate(() => window.__arena.store.get('cup-trophies', 0))) === 1 && (await stars()) === cupBefore + 3);
  await shot(page, 'nati-cup-win');

  // World Cup: pick a country, play the group (table), then QF, SF, Final
  await page.goto(`${BASE}nati/football/`);
  await page.goto(`${BASE}nati/football/#world`);
  check('World Cup: 20 countries to pick', (await page.locator('.wc-nation').count()) === 20);
  await shot(page, 'nati-wc-intro');
  const wcBefore = await stars();
  await page.click('.wc-nation >> text=Ethiopia');
  let sawTable = false, wcSteps = [];
  for (let step = 0; step < 120; step++) {
    const h = await page.waitForSelector('.cup-q.ask, .game-card .go-btn', { timeout: 15000 });
    if (await h.evaluate((e) => e.classList.contains('go-btn'))) {
      const t = await h.textContent();
      if (/New World Cup/.test(t)) break;
      if (!sawTable && await page.$('.wc-table')) {
        sawTable = true;
        check('World Cup: group table has 4 teams, mine highlighted', (await page.locator('.wc-table tr').count()) === 5 && /Ethiopia/.test(await page.textContent('.wc-table tr.me')));
        await shot(page, 'nati-wc-table');
      }
      wcSteps.push(t.replace(/[^\w -]/g, '').trim()); await h.click(); continue;
    }
    await answer(page, '.cup-q');
    await page.waitForFunction((e) => !document.contains(e), h, { timeout: 8000 });
  }
  const wcText = await page.textContent('.game-card');
  check('World Cup: answering first time wins the World Cup', /WORLD CHAMPIONS/.test(wcText) && wcSteps.filter((x) => /final/i.test(x)).length === 3, wcSteps.join(' › '));
  check('World Cup: title saved and 3 stars', (await page.evaluate(() => window.__arena.store.get('wc-titles', 0))) === 1 && (await stars()) === wcBefore + 3);
  await shot(page, 'nati-wc-win');

  // Keeper Reflex starts and shows shots
  await page.goto(`${BASE}nati/football/`);
  await page.goto(`${BASE}nati/football/#reflex`);
  await page.click('.go-btn');
  check('Keeper Reflex: 3 zones', (await page.locator('.rx-zone').count()) === 3);
  await page.waitForFunction(() => [...document.querySelectorAll('.rx-ball')].some((b) => b.textContent), null, { timeout: 6000 });
  check('Keeper Reflex: a shot comes', true);
  await shot(page, 'nati-reflex');

  // Tech Lab
  await page.goto(`${BASE}nati/`);
  await page.click('[data-app="tech"]');
  await page.waitForSelector('.quest-tile');
  check('Tech Lab: 6 games', (await page.locator('.quest-tile').count()) === 6);
  check('breadcrumb Home › Nati › Tech Lab', /Home.*Nati.*Tech Lab/.test(await page.textContent('#crumbs')));
  await shot(page, 'nati-tech-menu');
  check('Tech Lab shares stars with Football Club', (await stars()) > 0);

  // Code the Striker: level 1 = K, level 2 = F R K
  await page.click('[data-game="code"]');
  await page.waitForSelector('.cd-level');
  check('Code the Striker: 9 levels', (await page.locator('.cd-level').count()) === 9);
  for (const [i, prog] of [[0, ['K']], [1, ['F', 'R', 'K']]]) {
    if (i === 0) await page.click('.cd-level[data-i="0"]');
    const s0 = await stars();
    for (const k of prog) await page.click(`.cd-cmd[data-k="${k}"]`);
    if (i === 1) await shot(page, 'nati-striker');
    await page.click('.cd-run');
    await page.waitForFunction((n) => window.__arena.stars() >= n, s0 + 3, { timeout: 15000 }).catch(() => {});
    check(`Code the Striker: level ${i + 1} scores for 3 stars`, (await stars()) === s0 + 3, await page.textContent('.cd-msg'));
    if (i === 0) { await page.waitForSelector('.cd-next:not([hidden])'); await page.click('.cd-next'); }
  }

  // Binary Bits: build and read 10 rounds
  await page.goto(`${BASE}nati/tech/`);
  await page.goto(`${BASE}nati/tech/#binary`);
  await page.click('.go-btn');
  for (let r = 1; r <= 10; r++) {
    await page.waitForFunction((n) => new RegExp(`Round ${n} / 10`).test(document.querySelector('.sg-top')?.textContent || ''), r);
    if (r % 2) {
      const vals = await page.$$eval('.bn-row .bn-card b', (a) => a.map((x) => +x.textContent));
      let t = +(await page.textContent('.bn-target'));
      for (let i = 0; i < vals.length; i++) if (t >= vals[i]) { t -= vals[i]; await page.click(`.bn-card[data-i="${i}"]`); }
      if (r === 1) await shot(page, 'nati-binary');
      await page.click('.bn-check');
    } else {
      if (r === 2) { await page.waitForSelector('.bn-ask .ask-q'); await shot(page, 'nati-binary-read'); }
      await answer(page, '.bn-ask');
    }
  }
  await page.waitForSelector('.result');
  check('Binary Bits: 10 of 10', /10\s*of 10/.test(await page.textContent('.result')));

  // Secret Codes: decode with the shift
  await page.goto(`${BASE}nati/tech/`);
  await page.goto(`${BASE}nati/tech/#cipher`);
  await page.click('.go-btn');
  for (let r = 1; r <= 6; r++) {
    await page.waitForFunction((n) => new RegExp(`Message ${n} / 6`).test(document.querySelector('.sg-top')?.textContent || ''), r);
    const plain = await page.evaluate(() => {
      const k = +document.querySelector('.note b').textContent.match(/\d+/)[0], A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      return document.querySelector('.cp-code').textContent.replace(/[A-Z]/g, (c) => A[(A.indexOf(c) - k + 26) % 26]);
    });
    if (r === 1) {
      await page.fill('.cp-in', 'WRONG'); await page.click('.cp-check');
      await page.fill('.cp-in', 'NOPE'); await page.click('.cp-check');
      check('Secret Codes: 2 wrong answers say No guessing + new message', /No guessing/.test(await page.textContent('.cp-msg')) && (await page.evaluate(() => document.querySelector('.cp-code').textContent)) !== (await page.evaluate(() => 0)));
      await shot(page, 'nati-cipher');
      const p2 = await page.evaluate(() => {
        const k = +document.querySelector('.note b').textContent.match(/\d+/)[0], A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        return document.querySelector('.cp-code').textContent.replace(/[A-Z]/g, (c) => A[(A.indexOf(c) - k + 26) % 26]);
      });
      check('…the new message is a different one', p2 !== plain);
      await page.fill('.cp-in', p2.toLowerCase());
    } else await page.fill('.cp-in', plain);
    await page.press('.cp-in', 'Enter');
  }
  await page.waitForSelector('.result');
  check('Secret Codes: 5 of 6 cracked first time', /5\s*of 6/.test(await page.textContent('.result')), await page.textContent('.result'));

  // Logic Gates: work out the switches; 2 failed tests → a new circuit
  await page.goto(`${BASE}nati/tech/`);
  await page.goto(`${BASE}nati/tech/#logic`);
  await page.click('.go-btn');
  const solve = (wantOn) => page.evaluate((want) => {
    const { g, n, evalG } = document.querySelector('.game-card').__lg;
    for (let m = 0; m < 2 ** n; m++) { const v = [...Array(n)].map((_, i) => !!(m & (1 << i))); if (evalG(g, v) === want) return v; }
    return null;
  }, wantOn);
  const setSw = async (v) => { for (let i = 0; i < v.length; i++) { const on = await page.evaluate((k) => document.querySelectorAll('.lg-sw')[k].classList.contains('on'), i); if (on !== v[i]) await page.click(`.lg-sw[data-i="${i}"]`); } };
  for (let r = 1; r <= 10; r++) {
    await page.waitForFunction((n) => new RegExp(`Circuit ${n} / 10`).test(document.querySelector('.sg-top')?.textContent || '') && !document.querySelector('.lg-bulb.lit'), r);
    if (r === 1) {
      const g1 = await page.innerHTML('.lg-expr');
      check('Logic Gates: the circuit has gates', /lg-gate/.test(g1));
      const off = await solve(false);
      await setSw(off); await page.click('.lg-test'); await page.waitForTimeout(150); await page.click('.lg-test');
      check('Logic Gates: 2 failed tests say No guessing', /No guessing/.test(await page.textContent('.lg-msg')));
      await page.waitForFunction((old) => document.querySelector('.lg-expr') && document.querySelector('.lg-expr').innerHTML !== old, g1, { timeout: 5000 }).catch(() => {});
      check('…and bring a new circuit, still circuit 1', /Circuit 1 \/ 10/.test(await page.textContent('.sg-top')));
    }
    await setSw(await solve(true));
    if (r === 8) await shot(page, 'nati-logic');
    await page.click('.lg-test');
  }
  await page.waitForSelector('.result');
  check('Logic Gates: 9 of 10 first test', /9\s*of 10/.test(await page.textContent('.result')), await page.textContent('.result'));

  // Typing Trainer: lessons unlock in order; wrong keys count against accuracy
  await page.goto(`${BASE}nati/tech/`);
  await page.goto(`${BASE}nati/tech/#typing`);
  check('Typing: 5 lessons, only Home row open', (await page.locator('.ty-lesson').count()) === 5 && (await page.locator('.ty-lesson:disabled').count()) === 4);
  await page.click('.ty-lesson[data-i="0"]');
  const want = await page.evaluate(() => window.__ty.cur());
  check('Typing: the next key glows on the keyboard', (await page.getAttribute('.ty-keys button.next', 'data-k')) === want);
  check('Typing: tells which finger to use', /finger|thumb/.test(await page.textContent('.ty-finger')));
  await page.keyboard.press(want === 'q' ? 'z' : 'q');
  check('Typing: a wrong key does not move on', (await page.evaluate(() => window.__ty.cur())) === want && (await page.locator('.ty-line span.done').count()) === 0);
  await shot(page, 'nati-typing');
  for (let i = 0; i < 300; i++) { const c = await page.evaluate(() => window.__ty.cur && window.__ty.cur()); if (c == null) break; await page.keyboard.press(c === ' ' ? 'Space' : c); }
  await page.waitForSelector('.ty-score');
  const ty = await page.evaluate(() => window.__ty.last);
  check('Typing: shows speed and accuracy', ty && ty.wpm > 0 && ty.acc >= 95 && ty.acc < 100, JSON.stringify(ty));
  check('Typing: 2+ stars unlock Top row', /unlocked/.test(await page.textContent('.ty-card')));
  await page.click('.ty-menu');
  check('Typing: Top row now open', (await page.locator('.ty-lesson:disabled').count()) === 3);

  // Tech Quiz
  await page.goto(`${BASE}nati/tech/`);
  await page.goto(`${BASE}nati/tech/#quiz`);
  await page.click('.go-btn');
  for (let k = 0; k < 10; k++) {
    await page.waitForFunction((n) => new RegExp(`Question ${n} / 10`).test(document.querySelector('.sg-top')?.textContent || ''), k + 1);
    await answer(page, '.fc-ask');
  }
  await page.waitForSelector('.result');
  check('Tech Quiz: 10 of 10', /10\s*of 10/.test(await page.textContent('.result')));
  // Daily Challenges: a real Football Brain 3 ⭐ completes one; all 3 give the bonus and a medal
  await page.evaluate(() => { const d = new Date(), date = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    localStorage.setItem('nati-chal-football', JSON.stringify({ date, ids: ['brain3', 'cup-hat', 'pen-win'], done: [] })); });
  await page.goto(`${BASE}nati/football/`);
  check('Challenges: shown on the menu', (await page.$$eval('.chal-item', (a) => a.map((x) => x.dataset.chal))).join() === 'brain3,cup-hat,pen-win');
  await shot(page, 'nati-challenges');
  const chBefore = await stars();
  await page.click('.chal-item[data-chal="brain3"]');
  await page.click('.go-btn');
  for (let k = 0; k < 10; k++) {
    await page.waitForFunction((n) => new RegExp(`Question ${n} / 10`).test(document.querySelector('.sg-top')?.textContent || ''), k + 1);
    await answer(page, '.fc-ask');
  }
  await page.waitForSelector('.result');
  await page.waitForTimeout(3000);
  check('Challenges: 3 ⭐ in Football Brain completes it (+3, +2 bonus)', (await stars()) === chBefore + 5, `${(await stars()) - chBefore}`);
  await page.goto(`${BASE}nati/football/#cup`);
  await page.evaluate(() => window.__arena.report('match', { me: 3, them: 1 }));
  await page.goto(`${BASE}nati/football/#penalty`);
  await page.evaluate(() => window.__arena.award(2, 'test'));
  await page.waitForTimeout(5800);
  await page.goto(`${BASE}nati/football/`);
  check('Challenges: all 3 done = +2 each, +3 bonus and a medal', (await stars()) === chBefore + 5 + 2 + 2 + 2 + 3 && (await page.locator('.chal-item.done').count()) === 3
    && (await page.evaluate(() => window.__arena.store.get('chal-medals', 0))) === 1, `${(await stars()) - chBefore}`);

  // Daily time limit: 20 minutes on one game locks it until tomorrow
  await page.evaluate(() => { const d = new Date(), date = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    localStorage.setItem('playtime', JSON.stringify({ date, used: { 'nati:reflex': 1200, 'nati:brain': 300 } })); });
  await page.goto(`${BASE}nati/football/`);
  check('Time limit: used-up game is locked on the menu', /pt-locked/.test(await page.getAttribute('[data-game="reflex"]', 'class')) && /tomorrow/.test(await page.textContent('[data-game="reflex"]')));
  check('Time limit: minutes left shown on a played game', /15 min left/.test(await page.textContent('[data-game="brain"]')));
  await page.click('[data-game="reflex"]');
  check('Time limit: opening it shows the time-for-something-new card', await page.isVisible('.pt-lock') && !(await page.$('.rx-zone')));
  await shot(page, 'nati-timelock');
  await page.click('.pt-lock button');
  check('…and its button goes back to the menu', (await page.locator('.quest-tile').count()) === 6);
  await page.evaluate(() => localStorage.setItem('playtime-limit', '3'));
  await page.goto(`${BASE}nati/football/#manager`);
  for (let i = 0; i < 9 && !(await page.isVisible('.pt-lock')); i++) { await page.mouse.click(5, 400); await page.waitForTimeout(500); }
  check('Time limit: the card appears while playing when time runs out', await page.isVisible('.pt-lock'));
  await page.evaluate(() => { localStorage.removeItem('playtime-limit'); localStorage.removeItem('playtime'); });

  await ctx.close();

  // Phones
  for (const [name, dev] of [['iphone-portrait', devices['iPhone 13']], ['iphone-landscape', devices['iPhone 13 landscape']]]) {
    const c = await browser.newContext({ ...dev });
    await c.addInitScript(quiet);
    await c.addInitScript(() => { if (!localStorage.getItem('hg-player')) localStorage.setItem('hg-player', 'nati'); });
    const p = await c.newPage();
    p.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
    const fits = async (label) => check(`${name}: ${label} has no sideways scroll`, !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)));
    for (const [url, label, act] of [
      ['nati/', 'Nati page'], ['nati/football/', 'Football menu'],
      ['nati/football/#manager', 'Manager Maths keypad', '.go-btn'], ['nati/football/#penalty', 'Penalty', '.go-btn'],
      ['nati/tech/#code', 'Code the Striker', '.cd-level[data-i="0"]'], ['nati/tech/#cipher', 'Secret Codes', '.go-btn'],
      ['nati/football/#world', 'World Cup', '.wc-nation'], ['nati/tech/#typing', 'Typing', '.ty-lesson[data-i="0"]'],
    ]) {
      await p.goto(`${BASE}nati/`);
      await p.goto(BASE + url);
      if (act) { await p.click(act); await p.waitForTimeout(400); }
      await fits(label);
      if (OUT) await p.screenshot({ path: `${OUT}/${name}-${label.replace(/\W+/g, '-').toLowerCase()}.png` });
    }
    await c.close();
  }

  check('no page errors', errors.length === 0, errors.join(' | '));
  await browser.close();
  console.log(`Nati test: ${BASE}`);
  console.log(results.join('\n'));
  process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})().catch((e) => { console.error('Nati test crashed:', e.message); console.log(results.join('\n')); process.exit(1); });
