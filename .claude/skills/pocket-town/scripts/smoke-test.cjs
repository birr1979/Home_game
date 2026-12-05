// Pocket Town smoke test.
// Usage: NODE_PATH=<dir>/node_modules node smoke-test.cjs [url]
// url defaults to the live site; a file:///.../town/index.html URL tests a local copy.
// Exits with code 1 if any check fails or the page throws an error.
const { chromium } = require('playwright');

const target = process.argv[2] || 'https://birr1979.github.io/Home_game/maki/town/';
// Runs before the page's scripts, so it writes Maki's own (player-prefixed) key directly. See Players in shared/home.js.
const unlockRooms = () => {
  const d = new Date();
  localStorage.setItem('hg-migrated', '1');
  localStorage.setItem('p:maki:pocket-town-locks', JSON.stringify({ date: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, upTo: 5 }));
};
const { answer, wrong, info } = require('./ask-helper.cjs');

(async () => {
  let browser;
  try { browser = await chromium.launch({ channel: 'msedge' }); } catch (_) { browser = await chromium.launch(); }
  // 6000 x 700 shows the whole world at scale 1, so every room is on screen.
  const ctx = await browser.newContext({ viewport: { width: 6000, height: 700 } });
  const page = await ctx.newPage();
  await page.addInitScript(unlockRooms);
  await page.addInitScript(() => { if (!localStorage.getItem('hg-player')) localStorage.setItem('hg-player', 'maki'); });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.__audio = [];
    const A = window.Audio;
    window.Audio = function (src) { const el = new A(src); window.__audio.push(el); return el; };
  });

  const results = [];
  const check = (name, ok, note = '') => results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${note ? `  (${note})` : ''}`);
  const box = async (sel) => page.locator(sel).boundingBox();

  await page.goto(target, { waitUntil: 'load' });
  check('title screen shows Play', await page.isVisible('#playBtn'));

  // How-to guide: walk to the last step, whose button starts the game.
  await page.click('#howBtn');
  let steps = 1;
  while (steps < 20 && !/play/i.test(await page.textContent('#stepNext'))) { await page.click('#stepNext'); steps++; }
  check('guide reaches "Let\'s play!"', steps > 1 && steps < 20, `${steps} steps`);
  await page.click('#stepNext');
  await page.waitForTimeout(800);
  check('guide starts the game', await page.evaluate(() => document.getElementById('intro').hidden && document.getElementById('howto').hidden));

  const ents = await page.locator('.ent').count();
  check('default town has 23 things', ents === 23, `found ${ents}`);

  // Feed the apple (id 8) to Mo (id 7): drop it on Mo's mouth.
  const apple = await box('.ent[data-id="8"]'), mo = await box('.ent[data-id="7"]');
  if (apple && mo) {
    await page.mouse.move(apple.x + apple.width / 2, apple.y + apple.height / 2);
    await page.mouse.down();
    await page.mouse.move(mo.x + mo.width / 2, mo.y + mo.height * (88 / 220), { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(700);
    check('feeding a friend', (await page.locator('.ent[data-id="8"]').count()) === 0);
  } else check('feeding a friend', false, 'apple or Mo not found');

  // The fridge makes food.
  const before = await page.locator('.item').count();
  const fridge = await box('[data-f="fridge"]');
  await page.mouse.click(fridge.x + fridge.width / 2, fridge.y + fridge.height * 0.7);
  await page.waitForTimeout(400);
  check('fridge spawns food', (await page.locator('.item').count()) === before + 1);

  // Supplies run out: the fridge starts with 6, so 5 more taps empty it and the 7th gives nothing.
  for (let i = 0; i < 5; i++) { await page.mouse.click(fridge.x + fridge.width / 2, fridge.y + fridge.height * 0.7); await page.waitForTimeout(120); }
  await page.waitForTimeout(300);
  const fullCount = await page.locator('.item').count();
  await page.mouse.click(fridge.x + fridge.width / 2, fridge.y + fridge.height * 0.7);
  await page.waitForTimeout(400);
  check('fridge runs out', (await page.locator('.item').count()) === fullCount
    && await page.evaluate(() => document.getElementById('stock-fridge').classList.contains('empty')));

  // Market: take something from the cooler and drop it on the scanner.
  const shopOnce = async () => {
    const cooler = await box('[data-f="cooler"]');
    await page.mouse.click(cooler.x + cooler.width / 2, cooler.y + cooler.height * 0.5);
    await page.waitForTimeout(1200);
    const bb = await page.locator('.item').last().boundingBox();
    const till = await box('[data-f="checkout"]');
    await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
    await page.mouse.down();
    await page.mouse.move(till.x + till.width * 0.23, till.y + 15, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(1500);
  };
  check('price board lists 11 items', (await page.locator('#priceboard .pr').count()) === 11);
  // With $0 the item can't be bought: the fridge stays empty.
  await shopOnce();
  check('can\'t buy without money', (await page.textContent('#stock-fridge')) === '🛒');
  // Give the town $100 (as if earned at school), reload, and buy again.
  await page.waitForTimeout(600);
  await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('pocket-town-save-v1'));
    d.money = 100;
    localStorage.setItem('pocket-town-save-v1', JSON.stringify(d));
    Storage.prototype.setItem = () => {}; // stop the page saving over it while it unloads
  });
  await page.reload();
  await page.click('#playBtn', { force: true });
  await page.waitForTimeout(800);
  await shopOnce();
  const fridgeNow = await page.textContent('#stock-fridge');
  const left = +(await page.textContent('#money b'));
  check('paying at the market refills the fridge', fridgeNow === '1' && left < 100 && left >= 91, `fridge ${fridgeNow}, $${left} left`);

  // Wardrobe: tapping opens the doors; tapping a hanger swaps outfits with the nearest friend (Pip).
  const ward = await box('[data-f="wardrobe"]');
  await page.mouse.click(ward.x + ward.width / 2, ward.y + ward.height * 0.5);
  await page.waitForTimeout(400);
  check('wardrobe opens to show clothes', await page.isVisible('[data-f="hook0"]'));
  const hook = await box('[data-f="hook0"]');
  await page.mouse.click(hook.x + hook.width / 2, hook.y + hook.height * 0.3);
  await page.waitForTimeout(300);
  const swapped = await page.evaluate(() => ({
    pip: document.querySelector('.ent[data-id="1"]').innerHTML.includes('#ff5d8f'),
    hook: document.querySelector('[data-f="hook0"]').innerHTML.includes('#4aa3ff'),
  }));
  check('hanger swaps outfits', swapped.pip && swapped.hook, JSON.stringify(swapped));
  // Hat shelf: Pip swaps his crown for the party hat in the first spot.
  const itemsBefore = await page.locator('.item').count();
  const hat0 = await box('[data-f="hat0"]');
  await page.mouse.click(hat0.x + hat0.width / 2, hat0.y + hat0.height / 2);
  await page.waitForTimeout(500);
  check('hat shelf swaps hats', await page.evaluate(() => document.querySelector('[data-f="hat0"]').innerHTML.includes('#ffc83d'))
    && (await page.locator('.item').count()) === itemsBefore);

  // The cashier (id 23) stays at the till: dragging him does nothing.
  const gus = await box('.ent[data-id="23"]');
  await page.mouse.move(gus.x + gus.width / 2, gus.y + gus.height * 0.4);
  await page.mouse.down();
  await page.mouse.move(gus.x - 300, gus.y + 100, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  const gus2 = await box('.ent[data-id="23"]');
  check('cashier stays at the till', Math.abs(gus2.x - gus.x) < 2 && Math.abs(gus2.y - gus.y) < 2);

  // Bathroom: the sink makes bath things, the tub makes bubbles, and tapping a bubble pops it.
  const beforeSink = await page.locator('.item').count();
  const sink = await box('[data-f="sink"]');
  await page.mouse.click(sink.x + sink.width / 2, sink.y + sink.height * 0.6);
  await page.waitForTimeout(400);
  check('sink spawns a bath thing', (await page.locator('.item').count()) === beforeSink + 1);
  const tub = await box('[data-f="tub"]');
  await page.mouse.click(tub.x + tub.width * 0.9, tub.y + tub.height * 0.15);
  await page.waitForTimeout(1300);
  const nBub = await page.locator('.bubble').count();
  check('tub makes bubbles', nBub > 0, `${nBub} bubbles`);
  const bub = await box('.bubble >> nth=0');
  if (bub) {
    await page.mouse.click(bub.x + bub.width / 2, bub.y + bub.height / 2);
    await page.waitForTimeout(50);
    check('tapping a bubble pops it', (await page.locator('.bubble.popped').count()) > 0);
  } else check('tapping a bubble pops it', false, 'no bubble');

  // The bedroom lamp turns the lights off.
  const lamp = await box('[data-f="lamp0"]');
  await page.mouse.click(lamp.x + lamp.width / 2, lamp.y + lamp.height * 0.7);
  await page.waitForTimeout(200);
  check('lamp makes the bedroom dark', await page.evaluate(() => document.getElementById('shade0').classList.contains('on')));

  // Music: the rendered playlist exists and is playing.
  await page.waitForFunction(() => window.__audio.some((e) => e.duration > 10), null, { timeout: 20000 }).catch(() => {});
  const music = await page.evaluate(() => {
    const el = window.__audio.find((e) => e.duration > 10);
    return el ? { playing: !el.paused, seconds: Math.round(el.duration) } : null;
  });
  check('music is playing', !!(music && music.playing), music ? `${music.seconds}s track` : 'no music track');
  await page.click('#music');
  check('🎵 turns music off', await page.evaluate(() => { const el = window.__audio.find((e) => e.duration > 10); return !el || el.paused; }));
  await page.click('#music');

  // The ? button reopens the guide.
  await page.click('#help');
  check('? opens the guide', await page.isVisible('#howto'));
  await page.click('#howClose');

  // Saving.
  await page.waitForTimeout(600);
  check('town is saved', await page.evaluate(() => !!localStorage.getItem('pocket-town-save-v1')));

  // School: both chalkboards have all their letters, and staying there earns $1 a second.
  {
    const sctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const sp = await sctx.newPage();
    await sp.addInitScript(unlockRooms);
    await sp.addInitScript(() => { if (!localStorage.getItem('hg-player')) localStorage.setItem('hg-player', 'maki'); });
    sp.on('pageerror', (e) => errors.push(e.message));
    // Record what the voice is asked to say instead of speaking it.
    await sp.addInitScript(() => {
      window.__said = [];
      if (window.speechSynthesis) speechSynthesis.speak = (u) => window.__said.push(u.text);
    });
    await sp.goto(target, { waitUntil: 'load' });
    await sp.click('#playBtn', { force: true });
    await sp.waitForTimeout(600);
    const abc = await sp.locator('[data-f="abc"] .ltr').count(), fidel = await sp.locator('[data-f="fidel"] .ltr').count();
    check('chalkboards show A-Z and 34 Amharic letters', abc === 26 && fidel === 34, `${abc} + ${fidel}`);
    await sp.click('.dot[data-room="5"]');
    await sp.waitForTimeout(3600);
    const earned = +(await sp.textContent('#money b'));
    check('school earns money', earned >= 2 && earned <= 4, `$${earned}`);
    // Tapping a chalkboard lights a letter and says it.
    for (const id of ['abc', 'fidel']) {
      const b = await sp.locator(`[data-f="${id}"]`).boundingBox();
      await sp.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
      await sp.waitForTimeout(300);
    }
    const said = await sp.evaluate(() => window.__said.filter((s) => s.trim())); // skip the silent unlock word
    check('chalkboard letters are spoken', said.length === 2 && /^([A-Z]|ay)$/.test(said[0]) && said[1].length > 0, JSON.stringify(said));
    await sctx.close();
  }

  // Service worker cache version (http/https only).
  if (/^https?:/.test(target)) {
    const sw = await page.evaluate(async () => (await (await fetch('../../sw.js', { cache: 'no-store' })).text()).match(/CACHE = '([^']+)'/));
    check('service worker reachable', !!sw, sw ? sw[1] : '');
  }

  // Room locks: a fresh day starts with only the bedroom open.
  {
    const lc = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await lc.addInitScript(() => { localStorage.setItem('hg-player', 'maki'); });
    const lp = await lc.newPage();
    lp.on('pageerror', (e) => errors.push(e.message));
    await lp.goto(target, { waitUntil: 'load' });
    await lp.click('#playBtn', { force: true });
    await lp.waitForTimeout(600);
    check('rooms 1-5 start locked', (await lp.locator('.dot.locked').count()) === 5);
    await lp.click('.dot[data-room="3"]');
    await lp.waitForSelector('#lockbox:not([hidden])');
    check('tapping a far room asks to open the next one', /Kitchen/.test(await lp.textContent('#lockbox .lock-title')));
    // Two wrong answers: "No guessing" and a new question.
    const first = await wrong(lp, '#lockbox .lock-ask');
    await lp.waitForTimeout(first.typed ? 300 : 1400);
    await wrong(lp, '#lockbox .lock-ask');
    await lp.waitForTimeout(300);
    check('two wrong answers say No guessing', /No guessing/.test(await lp.textContent('#lockbox .ask-fb')));
    await lp.waitForTimeout(2500);
    const second = await info(lp, '#lockbox .lock-ask');
    check('…and change the question', second.q !== first.q, `${first.q} → ${second.q}`);
    if (process.env.OUT) await lp.screenshot({ path: require('path').join(process.env.OUT, 'town-lock.png') });
    await answer(lp, '#lockbox .lock-ask');
    await lp.waitForTimeout(1200);
    check('right answer opens the kitchen', (await lp.locator('.dot.locked').count()) === 4 && await lp.evaluate(() => window.__town.currentRoom() === 1));
    check('lock dialog closes', await lp.isHidden('#lockbox'));
    const saved = await lp.evaluate(() => JSON.parse(localStorage.getItem('pocket-town-locks')).upTo);
    check('opened rooms are saved for today', saved === 1);
    await lc.close();
  }

  await browser.close();
  console.log(`Pocket Town smoke test: ${target}`);
  console.log(results.join('\n'));
  if (errors.length) console.log('PAGE ERRORS:\n  ' + errors.join('\n  '));
  const failed = results.some((r) => r.startsWith('FAIL')) || errors.length > 0;
  console.log(failed ? 'RESULT: FAILED' : 'RESULT: ALL PASSED');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('Smoke test crashed:', e.message); process.exit(1); });
