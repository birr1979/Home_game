// Home hub + Dash Robot test, with a pretend Dash (fake Web Bluetooth that records every command).
// Usage: NODE_PATH=<dir>/node_modules node hub-dash-test.cjs [base-url] [screenshot-dir]
// base-url defaults to the live site and must end in "/". Screenshots are only saved when a folder is given.
// Exits with code 1 if any check fails or a page throws an error.
const { chromium, devices } = require('playwright');
const BASE = process.argv[2] || 'https://birr1979.github.io/Home_game/';
const OUT = process.argv[3];

const fakeBluetooth = () => {
  window.__sent = [];
  const char = { writeValueWithoutResponse: async (d) => { window.__sent.push([...d]); } };
  const device = {
    name: 'Dash', addEventListener() {},
    gatt: { connected: false, async connect() { this.connected = true; return { getPrimaryService: async () => ({ getCharacteristic: async () => char }) }; } },
  };
  Object.defineProperty(navigator, 'bluetooth', { value: { requestDevice: async () => device } });
};

(async () => {
  let browser;
  try { browser = await chromium.launch({ channel: 'msedge' }); } catch (_) { browser = await chromium.launch(); }
  const results = [];
  const check = (name, ok, note = '') => results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${note ? `  (${note})` : ''}`);
  const errors = [];

  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(fakeBluetooth);
  await ctx.addInitScript(() => { if (!localStorage.getItem('hg-player')) localStorage.setItem('hg-player', 'amen'); });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));

  // Home hub
  await page.goto(BASE);
  check('hub shows 3 kids', (await page.locator('[data-kid]').count()) === 3);
  check('hub breadcrumb is Home (plus who is playing)', /^🏠Home/.test((await page.textContent('#crumbs')).trim()));
  if (OUT) await page.screenshot({ path: `${OUT}/hub-desktop.png` });

  // Into Pocket Town and back
  await page.click('[data-kid="maki"]');
  await page.waitForSelector('[data-app="town"]');
  check('Maki page has 4 apps', (await page.locator('[data-app]').count()) === 4);
  await page.click('[data-app="town"]');
  await page.waitForSelector('#playBtn');
  check('Pocket Town opens with breadcrumb', /Home.*Maki.*Pocket Town/.test(await page.textContent('#crumbs')));
  if (OUT) await page.screenshot({ path: `${OUT}/town-intro.png` });
  await page.click('#crumbs a >> nth=0');
  await page.waitForSelector('[data-kid="amen"]');
  check('breadcrumb Home goes back to hub', page.url().split('#')[0] === BASE);

  // Amen page, then Dash menu
  await page.click('[data-kid="amen"]');
  await page.waitForSelector('[data-app="dash"]');
  check('Amen page has Baby Learn + Dash Robot', (await page.locator('[data-app]').count()) === 2);
  await page.click('[data-app="dash"]');
  await page.waitForSelector('.tile');
  check('Dash menu has 5 sections', (await page.locator('.tile').count()) === 5);
  check('Dash breadcrumb', /Home.*Amen.*Dash Robot/.test(await page.textContent('#crumbs')));
  if (OUT) await page.screenshot({ path: `${OUT}/dash-menu.png` });

  // Connect the pretend Dash: eye off, tail dimmed, then lights.
  await page.click('#connect');
  await page.waitForFunction(() => document.getElementById('connText').textContent === 'Dash connected');
  const first = await page.evaluate(() => window.__sent.slice(0, 4));
  check('connect turns eye off and dims', JSON.stringify(first.slice(0, 3)) === JSON.stringify([[9, 0, 0], [8, 0], [4, 64]]), JSON.stringify(first));

  // Dances section, start a dance, then STOP
  await page.click('a.tile[href="#dances"]');
  check('breadcrumb shows Dances', /Dash Robot.*Dances/.test(await page.textContent('#crumbs')));
  await page.waitForFunction(() => document.querySelectorAll('.play.big').length === 15, null, { timeout: 3000 }).catch(() => {});
  check('15 dances listed', (await page.locator('.play.big').count()) === 15);
  if (OUT) await page.screenshot({ path: `${OUT}/dash-dances.png` });
  await page.evaluate(() => { window.__sent = []; });
  await page.click('text=Rocket Ride');
  await page.waitForTimeout(3500);
  const dance = await page.evaluate(() => window.__sent);
  check('dance sends Dash commands', dance.length > 10, `${dance.length} commands`);
  check('dance plays a Dash sound', dance.some((c) => c[0] === 0x18));
  await page.click('#stop');
  await page.waitForTimeout(300);
  await page.evaluate(() => { window.__sent = []; });
  await page.waitForTimeout(2500);
  check('STOP: no commands after stopping', (await page.evaluate(() => window.__sent.length)) === 0);

  // Breadcrumb back to Dash menu, then Sight Words
  await page.click('#crumbs a[href="#"]');
  await page.waitForFunction(() => document.querySelectorAll('.tile').length === 5, null, { timeout: 3000 }).catch(() => {});
  check('breadcrumb back to Dash menu', (await page.locator('.tile').count()) === 5);
  await page.click('a.tile[href="#words"]');
  await page.waitForFunction(() => document.querySelectorAll('.words .play').length === 100, null, { timeout: 3000 }).catch(() => {});
  check('100 sight words', (await page.locator('.words .play').count()) === 100);
  await page.click('.words .play >> text=/^said$/');
  await page.waitForTimeout(400);
  check('word click shows it big', (await page.textContent('.flash')) === 'said');
  await page.click('text=Next ▶');
  await page.waitForTimeout(200);
  check('Next goes to the next word', (await page.textContent('.flash')) === 'there');
  if (OUT) await page.screenshot({ path: `${OUT}/dash-words.png` });
  await page.click('#stop');

  // Kids songs: a song dance starts with an audio element
  await page.click('#crumbs a[href="#"]');
  await page.click('a.tile[href="#songs"]');
  await page.waitForFunction(() => document.querySelectorAll('.play.big').length === 11, null, { timeout: 3000 }).catch(() => {});
  check('11 songs', (await page.locator('.play.big').count()) === 11);
  await page.click('text=Jingle Bells');
  await page.waitForTimeout(500);
  check('song dance running', /Jingle Bells|Get ready/.test(await page.textContent('#status')));
  await page.click('#stop');
  if (OUT) await page.screenshot({ path: `${OUT}/dash-songs.png` });

  // Sounds and moves render
  await page.click('#crumbs a[href="#"]');
  await page.click('a.tile[href="#sounds"]');
  await page.evaluate(() => { window.__sent = []; });
  await page.click('.play >> text=/^Cow$/');
  const cow = await page.evaluate(() => window.__sent);
  check('Cow button sends the COW sound', cow.length === 1 && String.fromCharCode(...cow[0].slice(1, 11)) === 'SYSTCOW_MO');
  if (OUT) await page.screenshot({ path: `${OUT}/dash-sounds.png`, fullPage: true });
  await page.click('#crumbs a[href="#"]');
  await page.click('a.tile[href="#moves"]');
  await page.waitForFunction(() => document.querySelectorAll('.grid .play').length === 25, null, { timeout: 3000 }).catch(() => {});
  check('25 moves', (await page.locator('.grid .play').count()) === 25);
  if (OUT) await page.screenshot({ path: `${OUT}/dash-moves.png`, fullPage: true });

  // Browser back button walks the breadcrumbs too
  await page.goBack();
  await page.waitForFunction(() => document.querySelectorAll('.tile').length === 5, null, { timeout: 3000 }).catch(() => {});
  check('browser Back returns to Dash menu', (await page.locator('.tile').count()) === 5);
  await ctx.close();

  // Phones (no Bluetooth on iPhone: everything except Dash itself still works)
  for (const [name, dev] of [['iphone-portrait', devices['iPhone 13']], ['iphone-landscape', devices['iPhone 13 landscape']]]) {
    const c = await browser.newContext({ ...dev });
    await c.addInitScript(() => { if (!localStorage.getItem('hg-player')) localStorage.setItem('hg-player', 'amen'); });
    const p = await c.newPage();
    p.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
    await p.goto(BASE);
    if (OUT) await p.screenshot({ path: `${OUT}/${name}-hub.png` });
    await p.goto(`${BASE}dash/`); // old link redirects
    await p.waitForURL(/amen\/dash\//);
    check(`${name}: old dash/ link redirects`, true);
    await p.goto(`${BASE}amen/dash/#words`);
    await p.waitForSelector('.flash');
    if (OUT) await p.screenshot({ path: `${OUT}/${name}-words.png` });
    await p.goto(`${BASE}amen/dash/`);
    await p.waitForSelector('.tile');
    if (OUT) await p.screenshot({ path: `${OUT}/${name}-dash.png` });
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    check(`${name}: no sideways scroll`, !overflow);
    await c.close();
  }

  check('no page errors', errors.length === 0, errors.join(' | '));
  console.log(results.join('\n'));
  await browser.close();
  process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
