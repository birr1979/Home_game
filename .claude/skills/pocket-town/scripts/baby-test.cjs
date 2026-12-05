// Baby Learn test: launch screen, flash cards, tap/swipe/hold controls, tap party and lullabies.
// Usage: NODE_PATH=<dir>/node_modules node baby-test.cjs [base-url] [screenshot-dir]
// base-url defaults to the live site and must end in "/". Screenshots are only saved when a folder is given.
// Exits with code 1 if any check fails or a page throws an error.
const { chromium, devices } = require('playwright');
const BASE = process.argv[2] || 'https://birr1979.github.io/Home_game/';
const OUT = process.argv[3];

// Record what the voice says and which songs start, without real audio.
const spy = () => {
  window.__said = [];
  window.__songs = [];
  const fakeSpeech = { speak(u) { window.__said.push(u.text); setTimeout(() => u.onend && u.onend(), 50); }, cancel() {}, getVoices: () => [], addEventListener() {} };
  Object.defineProperty(window, 'speechSynthesis', { value: fakeSpeech });
  const A = window.Audio;
  window.Audio = function (src) { const el = new A(src); window.__songs.push(src); el.play = () => Promise.resolve(); return el; };
};

(async () => {
  let browser;
  try { browser = await chromium.launch({ channel: 'msedge' }); } catch (_) { browser = await chromium.launch(); }
  const results = [];
  const check = (name, ok, note = '') => results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${note ? `  (${note})` : ''}`);
  const errors = [];
  const shot = async (p, name) => { if (OUT) await p.screenshot({ path: `${OUT}/${name}.png` }); };

  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(spy);
  await ctx.addInitScript(() => { if (!localStorage.getItem('hg-player')) localStorage.setItem('hg-player', 'amen'); });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  const word = () => page.textContent('#card .word');
  const said = () => page.evaluate(() => window.__said[window.__said.length - 1]);

  await page.goto(BASE);
  check('hub lists Amen first', (await page.getAttribute('.tile >> nth=0', 'data-kid')) === 'amen');
  await page.click('[data-kid="amen"]');
  await page.waitForSelector('[data-app="baby"]');
  check('Amen page lists Baby Learn first', (await page.getAttribute('.tile >> nth=0', 'data-app')) === 'baby');
  await page.click('[data-app="baby"]');
  await page.waitForSelector('.cat');
  check('16 things to learn on the launch screen', (await page.locator('.cat').count()) === 16);
  check('breadcrumb Home › Baby Learn', /Home.*Amen.*Baby Learn/.test(await page.textContent('#menuCrumbs')));
  await page.waitForTimeout(900);
  await shot(page, 'baby-menu');

  // Animals: first card, tap to go on, voice says the animal sound
  await page.click('[data-cat="animals"]');
  await page.waitForSelector('#card .word');
  check('Animals opens on the cow', (await word()) === 'Cow');
  check('voice says the cow sound', /Moo/.test(await said()), await said());
  check('stage breadcrumb shows Animals', /Baby Learn.*Animals/.test(await page.textContent('#stageCrumbs')));
  await page.waitForTimeout(700);
  await shot(page, 'baby-animals');
  await page.mouse.click(640, 400);
  await page.waitForTimeout(100);
  check('tap anywhere: next card', (await word()) === 'Dog');
  await page.mouse.click(640, 400);
  await page.waitForTimeout(100);
  check('a second fast tap is ignored', (await word()) === 'Dog');
  await page.waitForTimeout(700);
  await page.mouse.move(400, 400); await page.mouse.down(); await page.mouse.move(700, 400, { steps: 5 }); await page.mouse.up();
  await page.waitForTimeout(100);
  check('swipe right: previous card', (await word()) === 'Cow');

  // A quick tap on back does nothing, holding it goes back
  await page.click('#back');
  await page.waitForTimeout(300);
  check('quick tap on back stays', !(await page.isHidden('#stage')));
  check('quick tap on back shows the hold hint', await page.evaluate(() => document.querySelector('#back').classList.contains('hint')));
  const back = await page.locator('#back').boundingBox();
  await page.mouse.move(back.x + 20, back.y + 20); await page.mouse.down(); await page.waitForTimeout(1100); await page.mouse.up();
  await page.waitForTimeout(200);
  check('holding back returns to the menu', await page.isHidden('#stage') && await page.isVisible('#cats'));

  // Numbers count, letters, shapes and black & white pictures
  await page.click('[data-cat="numbers"]');
  await page.waitForTimeout(800); await page.mouse.click(640, 400); await page.waitForTimeout(800); await page.mouse.click(640, 400);
  await page.waitForTimeout(300);
  check('number 3 shows three pictures', (await page.textContent('#card .big')) === '3' && (await page.locator('#card .count span').count()) === 3);
  check('number 3 is counted out loud', (await said()) === 'Three! One, two, three.', await said());
  await page.waitForTimeout(1600);
  await shot(page, 'baby-numbers');
  await page.goto(`${BASE}amen/baby/#letters`);
  await page.waitForSelector('#card .big');
  check('letters start with Aa for apple', (await page.textContent('#card .big')) === 'Aa' && /A is for apple/.test(await said()));
  await page.waitForTimeout(700);
  await shot(page, 'baby-letters');
  // Peekaboo: hands hide the picture, a tap opens them, the next tap brings a new hidden one
  await page.goto(`${BASE}amen/baby/#peek`);
  await page.waitForSelector('#card.peek.hidden');
  check('Peekaboo: picture starts hidden', (await page.textContent('#card .word')) === 'Where is it?' && (await said()) === 'Where is it?');
  await shot(page, 'baby-peek-hidden');
  await page.waitForTimeout(700); await page.mouse.click(640, 400); await page.waitForTimeout(700);
  check('Peekaboo: a tap uncovers it and says Peekaboo', await page.evaluate(() => document.querySelector('#card').classList.contains('found')) && /^Peekaboo! /.test(await said()), await said());
  await shot(page, 'baby-peek-found');
  await page.mouse.click(640, 400); await page.waitForTimeout(300);
  check('Peekaboo: the next tap hides a new one', await page.evaluate(() => document.querySelector('#card').classList.contains('hidden')));
  await page.goto(`${BASE}amen/baby/#look`);
  await page.waitForSelector('#card svg');
  check('Look & See shows a black and white picture', (await page.locator('#card .pic svg').count()) === 1);
  await page.waitForTimeout(700);
  await shot(page, 'baby-look');
  await page.goto(`${BASE}amen/baby/#colours`);
  await page.waitForSelector('#card .word');
  await page.waitForTimeout(700);
  await shot(page, 'baby-colours');

  // Auto play moves on by itself
  await page.goto(`${BASE}amen/baby/#shapes`);
  await page.waitForSelector('#card .word');
  await page.click('#auto');
  await page.waitForTimeout(3200);
  check('auto play moves to the next card', (await word()) !== 'Circle', await word());
  await page.click('#auto');

  // Tap party
  await page.goto(`${BASE}amen/baby/#party`);
  await page.waitForSelector('.party-hint');
  for (let k = 0; k < 4; k++) { await page.mouse.click(300 + k * 180, 300 + (k % 2) * 150); await page.waitForTimeout(120); }
  check('tap party makes bursts', (await page.locator('.burst').count()) >= 3);
  check('tap party says a colour every 4 taps', /^(Pink|Orange|Yellow|Green|Blue|Purple|Red|Teal)$/.test(await said()), await said());
  await shot(page, 'baby-party');

  // Lullabies
  await page.goto(`${BASE}amen/baby/#songs`);
  await page.waitForSelector('.song');
  check('11 lullabies', (await page.locator('.song').count()) === 11);
  await page.click('.song[data-song="lullaby"]');
  check('a lullaby starts playing', (await page.evaluate(() => window.__songs.length)) === 1 && await page.isVisible('.song.playing'));
  await page.waitForTimeout(500);
  await shot(page, 'baby-songs');

  // Mute is remembered
  await page.click('#mute');
  await page.reload();
  await page.waitForSelector('#mute');
  check('mute is remembered', (await page.textContent('#mute')) === '🔇');
  await page.click('#mute');
  await ctx.close();

  for (const [name, dev] of [['iphone-portrait', devices['iPhone 13']], ['iphone-landscape', devices['iPhone 13 landscape']]]) {
    const c = await browser.newContext({ ...dev });
    await c.addInitScript(spy);
    await c.addInitScript(() => { if (!localStorage.getItem('hg-player')) localStorage.setItem('hg-player', 'amen'); });
    const p = await c.newPage();
    p.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
    await p.goto(`${BASE}amen/baby/`);
    await p.waitForTimeout(900);
    await shot(p, `${name}-baby-menu`);
    check(`${name}: no sideways scroll`, !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)));
    for (const cat of ['animals', 'numbers', 'letters']) {
      await p.goto(`${BASE}amen/baby/#${cat}`);
      await p.waitForSelector('#card .word');
      if (cat === 'numbers') { await p.evaluate(() => { window.location.hash = 'numbers'; }); }
      await p.waitForTimeout(700);
      const fits = await p.evaluate(() => [...document.querySelectorAll('#card > *')].every((el) => {
        const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1;
      }));
      check(`${name}: ${cat} card fits the screen`, fits);
      await shot(p, `${name}-baby-${cat}`);
    }
    // Finger on the back button, like an iPad: iOS sends pointercancel during a long press, which must not stop the hold
    const cdp = await c.newCDPSession(p);
    const b = await p.locator('#back').boundingBox();
    const pt = [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }];
    const touch = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : pt });
    await touch('touchStart'); await p.waitForTimeout(150); await touch('touchEnd');
    await p.waitForTimeout(100);
    check(`${name}: short touch on back stays and shows the hint`, !(await p.isHidden('#stage')) && await p.isVisible('#back.hint'));
    await shot(p, `${name}-baby-back-hint`);
    await touch('touchStart');
    await p.waitForTimeout(200);
    await p.evaluate(() => document.querySelector('#back').dispatchEvent(new PointerEvent('pointercancel', { pointerType: 'touch', bubbles: true })));
    await p.waitForTimeout(1000);
    await touch('touchEnd');
    await p.waitForTimeout(200);
    check(`${name}: holding back with a finger returns to the menu (even if iOS cancels the pointer)`, await p.isHidden('#stage') && await p.isVisible('#cats'));
    await c.close();
  }

  check('no page errors', errors.length === 0, errors.join(' | '));
  console.log(`Baby Learn test: ${BASE}`);
  console.log(results.join('\n'));
  await browser.close();
  process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
