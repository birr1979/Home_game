// Players (accounts), Book Nook, Music Fun and School Fun.
// Usage: NODE_PATH=<dir>/node_modules node apps-test.cjs [base-url] [screenshot-dir]
// Music Fun's YouTube player is replaced by a fake one, so no video is loaded from the internet.
const { chromium, devices } = require('playwright');
const { answer, wrong, info } = require('./ask-helper.cjs');
const BASE = process.argv[2] || 'https://birr1979.github.io/Home_game/';
const OUT = process.argv[3];
const results = [], errors = [];
const check = (name, ok, note = '') => results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${note ? `  (${note})` : ''}`);
const quiet = () => { if (window.speechSynthesis) speechSynthesis.speak = () => {}; };
// A stand-in for the YouTube IFrame API: records calls, and lets the test end the video.
const fakeYouTube = () => {
  window.__yt = { played: 0, destroyed: 0, opts: null };
  window.YT = {
    PlayerState: { ENDED: 0, PLAYING: 1, PAUSED: 2 },
    Player: function (id, opts) {
      window.__yt.opts = opts;
      const self = this; let t = 0;
      this.playVideo = () => { window.__yt.played++; opts.events.onStateChange({ data: 1 }); };
      this.pauseVideo = () => {};
      this.getDuration = () => 100; this.getCurrentTime = () => t;
      this.destroy = () => { window.__yt.destroyed++; };
      window.__yt.jumpToEnd = () => { t = 99.5; };
      setTimeout(() => opts.events.onReady({ target: self }), 50);
    },
  };
};

(async () => {
  let browser;
  try { browser = await chromium.launch({ channel: 'msedge' }); } catch (_) { browser = await chromium.launch(); }
  const shot = async (p, n) => { if (OUT) await p.screenshot({ path: `${OUT}/${n}.png` }); };
  try {
    /* ---------- Players ---------- */
    const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 } });
    await ctx.addInitScript(quiet);
    await ctx.addInitScript(fakeYouTube);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('dialog', (d) => d.accept());
    // Old progress from before players existed goes to the Grown-up
    await page.goto(BASE);
    await page.evaluate(() => { localStorage.clear(); });
    await page.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('quest-stars', '42'); } });
    await page.goto(BASE);
    check('old progress moved to the Grown-up', await page.evaluate(() => { const k = Object.keys(window.localStorage); return k.includes('p:grownup:quest-stars') && !k.includes('quest-stars'); }));
    check('Home asks who is playing', /Who is playing/.test(await page.textContent('#hello')));
    await page.goto(`${BASE}maki/quest/`);
    await page.waitForURL(/\?pick/);
    check('an app page with no player goes to Home to pick', true);
    await page.click('[data-kid="maki"]');
    await page.waitForURL(/maki\/$/);
    check('tapping Maki opens her page as Maki', (await page.evaluate(() => Players.active())) === 'maki');
    check('the crumb bar shows who is playing', /Maki/.test(await page.textContent('.crumb-player')));
    await page.goto(`${BASE}maki/quest/`);
    check('Maki starts fresh (old stars stay with the Grown-up)', (await page.evaluate(() => window.__quest.stars())) === 0);
    await page.evaluate(() => window.__quest.award(4, 'test'));
    // Grown-up makes a PIN, sets a PIN for Nati
    await page.goto(BASE);
    const pin = async (digits) => { for (const d of digits) await page.click(`.hg-pin-pad button[data-k="${d}"]`); await page.waitForTimeout(250); };
    await page.click('#grownBtn');
    await pin('1234'); await pin('1234');
    await page.waitForSelector('#panel:not([hidden])');
    check('Grown-up: makes a PIN and sees settings', (await page.evaluate(() => Players.active())) === 'grownup' && await page.isVisible('[data-limit="30"]'));
    await page.click('[data-limit="30"]');
    check('Grown-up: time limit set to 30 minutes', (await page.evaluate(() => PlayTime.limit())) === 30 * 60 || (await page.evaluate(() => Players.setting('limit-min'))) === '30');
    await page.click('[data-pin="nati"]'); await pin('5555'); await pin('5555');
    check('Grown-up: Nati now has a PIN', await page.evaluate(() => Players.hasPin('nati')));
    await shot(page, 'apps-grownup');
    await page.goto(`${BASE}maki/quest/`);
    check('Grown-up has their own progress (42 old stars), not Maki\'s', (await page.evaluate(() => window.__quest.stars())) === 42);
    await page.evaluate(() => { const d = new Date(); localStorage.setItem('playtime', JSON.stringify({ date: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, used: { 'maki:jump': 5000 } })); });
    check('Grown-up is never time-locked', !(await page.evaluate(() => PlayTime.locked('maki:jump'))));
    await page.goto(BASE);
    await page.click('#leave');
    await page.click('[data-kid="nati"]');
    await pin('1111');
    check('wrong PIN keeps Nati locked', (await page.evaluate(() => Players.active())) !== 'nati');
    await page.click('[data-kid="nati"]');
    await pin('5555');
    await page.waitForURL(/nati\/$/);
    check('right PIN lets Nati in', (await page.evaluate(() => Players.active())) === 'nati');
    await page.goto(BASE);
    await page.click('[data-kid="maki"]');
    await page.waitForURL(/maki\/$/);
    await page.goto(`${BASE}maki/quest/`);
    check('Maki\'s stars are still hers (4)', (await page.evaluate(() => window.__quest.stars())) === 4);
    await page.goto(`${BASE}maki/`);
    check('Maki has Star Quest, Pocket Town, Book Nook and Music Fun', (await page.locator('[data-app]').count()) === 4);
    await shot(page, 'apps-maki-page');

    /* ---------- Book Nook ---------- */
    await page.click('[data-app="books"]');
    await page.waitForSelector('.quest-tile');
    check('Book Nook: 3 levels of books', (await page.locator('.group-title').allTextContents()).length === 3 && (await page.locator('.quest-tile').count()) >= 10);
    await shot(page, 'apps-books-menu');
    await page.click('[data-game="lumi-snow"]');
    const fs0 = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.bk-text')).fontSize));
    await page.click('.bk-size button[data-s="1"]');
    const fs1 = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.bk-text')).fontSize));
    check('Book: A+ makes the text bigger', fs1 > fs0, `${fs0} → ${fs1}`);
    await shot(page, 'apps-book-page');
    const pages = await page.evaluate(() => window.BOOKS.find((b) => b.id === 'lumi-snow').pages.length);
    for (let i = 0; i < pages; i++) await page.click('.bk-next');
    for (let k = 0; k < 3; k++) {
      if (k === 0) { await wrong(page, '.bk-ask'); await page.waitForTimeout(100); }
      await answer(page, '.bk-ask');
      if (k < 2) await page.waitForFunction((n) => (document.querySelector('.sg-top') || {}).textContent?.includes(`Question ${n}`), k + 2);
    }
    await page.waitForSelector('.result');
    check('Book: 2 of 3 first time after one slip', /2<\/b> of 3|2 of 3/.test(await page.innerHTML('.result')));
    await page.goto(`${BASE}maki/books/`);
    check('Book: font size remembered', (await page.evaluate(() => window.__arena.store.get('size', 2))) === 3);

    /* ---------- Music Fun ---------- */
    await page.evaluate(() => localStorage.setItem('hg-songs', JSON.stringify([{ id: 'song-test', title: 'Test Song', icon: '🌊', yt: 'abcdefghijk', lyrics: 'one little star\ntwo little stars\nthree little stars\nshining in the sky\nlight up the night' }])));
    await page.goto(`${BASE}maki/music/`);
    check('Music Fun: grown-up song + 4 built-in songs', (await page.locator('.quest-tile').count()) === 5);
    await shot(page, 'apps-music-menu');
    await page.click('[data-game="song-test"]');
    await page.click('.mu-watch');
    await page.waitForFunction(() => window.__yt.opts);
    const o = await page.evaluate(() => ({ host: window.__yt.opts.host, rel: window.__yt.opts.playerVars.rel, controls: window.__yt.opts.playerVars.controls, id: window.__yt.opts.videoId }));
    check('Video: plays inside the page from youtube-nocookie, no YouTube controls', o.host.includes('nocookie') && o.controls === 0 && o.id === 'abcdefghijk');
    check('Video: a cover blocks taps on YouTube links', await page.isVisible('.mu-cover'));
    await page.click('.mu-play');
    await page.evaluate(() => window.__yt.jumpToEnd());
    await page.waitForSelector('.mu-thanks', { timeout: 3000 });
    check('Video: closes just before the end and says Thanks Maki', /Thanks Maki/.test(await page.textContent('.mu-thanks')) && (await page.evaluate(() => window.__yt.destroyed)) >= 1);
    await shot(page, 'apps-music-thanks');
    check('Video: only once (no Watch button now)', !(await page.$('.mu-watch')));
    await page.goto(`${BASE}maki/music/`);
    await page.goto(`${BASE}maki/music/#song-test`);
    check('Video: still gone after coming back', !(await page.$('.mu-watch')) && /watched/.test(await page.textContent('.mu-card')));
    // Missing word
    await page.click('.mu-modes button[data-m="gap"]');
    for (let k = 0; k < 8; k++) {
      await page.waitForFunction((n) => (document.querySelector('.mu-count') || {}).textContent === `🧩 Word ${n} / 8`, k + 1);
      await answer(page, '.mu-ask');
    }
    await page.waitForSelector('.result');
    check('Missing word: 8 of 8', /8<\/b> of 8/.test(await page.innerHTML('.result')));
    await page.click('.mu-back');
    // Line order
    await page.click('.mu-modes button[data-m="order"]');
    for (let s = 0; s < 3; s++) {
      await page.waitForFunction((n) => document.querySelector('.sg-top')?.textContent.includes(`Set ${n} / 3`) && document.querySelectorAll('.mu-chip').length === 4, s + 1);
      const part = await page.evaluate(() => document.querySelector('.mu-card').__mu.part);
      for (const line of part) await page.locator('.mu-chip', { hasText: line }).first().click();
    }
    await page.waitForSelector('.result');
    check('Line order: 3 sets with no mistakes', /3<\/b> of 3/.test(await page.innerHTML('.result')));
    // Sing-along
    await page.click('.mu-back');
    await page.click('.mu-modes button[data-m="sing"]');
    check('Sing-along: current line is highlighted', (await page.locator('.mu-line.now').count()) === 1);
    await shot(page, 'apps-music-sing');
    for (let i = 0; i < 5; i++) await page.click('.mu-next');
    check('Sing-along: finishing says Bravo', /Bravo/.test(await page.textContent('.mu-card')));

    /* ---------- School Fun ---------- */
    await page.goto(BASE);
    await page.click('[data-kid="nati"]'); await pin('5555');
    await page.waitForURL(/nati\/$/);
    check('Nati has Football Club, Tech Lab and School Fun', (await page.locator('[data-app]').count()) === 3);
    await page.click('[data-app="school"]');
    await page.waitForSelector('.quest-tile');
    check('School Fun: 11 games in Maths, Science and Spanish', (await page.locator('.quest-tile').count()) === 11 && (await page.locator('.group-title').allTextContents()).join('|') === 'Maths Lab|Science Lab|¡Español!');
    check('School Fun: Today\'s Challenges', (await page.locator('.chal-item').count()) === 3);
    await shot(page, 'apps-school-menu');
    // Every generator makes valid questions
    const bad = await page.evaluate(() => {
      const out = [];
      for (let i = 0; i < 300; i++) for (const g of [6, 7, 8]) {
        const q = SchoolBank.math(g);
        if (!q.q || q.a === '' || q.a === 'NaN' || (q.c ? !q.c.includes(q.a) || q.c.length < 2 : !/^\d+$/.test(q.a))) out.push(JSON.stringify(q));
      }
      for (const f of ['words', 'futbol', 'phrases', 'number', 'listen']) for (let i = 0; i < 100; i++) { const q = SchoolBank[f](); if (q.c && !q.c.includes(q.a)) out.push(f); if (!q.c && !/^\d+$/.test(q.a)) out.push(f); }
      return out.slice(0, 3);
    });
    check('School Fun: 1,400 generated questions are all valid', bad.length === 0, bad.join(' | '));
    check('Spanish numbers: 37 is treinta y siete', await page.evaluate(() => SchoolBank.numEs(37) === 'treinta y siete' && SchoolBank.numEs(21) === 'veintiuno' && SchoolBank.numEs(100) === 'cien'));
    for (const id of ['math7', 'es-futbol']) {
      await page.goto(`${BASE}nati/school/`);
      await page.goto(`${BASE}nati/school/#${id}`);
      await page.click('.go-btn');
      for (let k = 0; k < 10; k++) {
        await page.waitForFunction((n) => new RegExp(`\\s${n} / 10`).test(document.querySelector('.sg-top')?.textContent || ''), k + 1);
        await answer(page, '.fc-ask');
      }
      await page.waitForSelector('.result');
      check(`School Fun ${id}: 10 of 10`, /10\s*of 10/.test(await page.textContent('.result')));
      if (id === 'es-futbol') check('Spanish: Hear again button', await page.isVisible('.es-hear'));
    }
    await shot(page, 'apps-school-done');
    await ctx.close();

    /* ---------- Phones ---------- */
    for (const [name, dev] of [['iphone-portrait', devices['iPhone 13']], ['iphone-landscape', devices['iPhone 13 landscape']]]) {
      const c = await browser.newContext({ ...dev });
      await c.addInitScript(quiet);
      await c.addInitScript(() => { localStorage.setItem('hg-player', 'maki'); });
      const p = await c.newPage();
      p.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
      const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      for (const [url, act, label] of [['maki/books/#star-girls', null, 'book'], ['maki/music/#ocean-calling', '.mu-modes button[data-m="sing"]', 'sing-along'], ['maki/music/#ocean-calling', '.mu-modes button[data-m="order"]', 'line-order'], ['nati/school/#es-words', '.go-btn', 'spanish'], [ '', null, 'home']]) {
        await p.goto(`${BASE}maki/`);
        await p.goto(BASE + url);
        if (act) await p.click(act);
        await p.waitForTimeout(400);
        check(`${name}: ${label} has no sideways scroll`, !(await wide()));
        await shot(p, `${name}-apps-${label}`);
      }
      await c.close();
    }
  } catch (e) {
    check('test ran to the end', false, e.message.split('\n')[0]);
  }
  check('no page errors', errors.length === 0, errors.join(' | '));
  await browser.close();
  console.log(`Apps test: ${BASE}`);
  console.log(results.join('\n'));
  process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
