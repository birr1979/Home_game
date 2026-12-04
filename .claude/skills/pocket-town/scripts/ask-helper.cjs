// Test helpers for shared/ask.js questions (typed number pad or read-first choices).
async function info(page, root) {
  await page.waitForFunction((r) => { const a = document.querySelector(`${r} .ask`) || document.querySelector(`${r}.ask`); return a && a.__ask; }, root, { timeout: 8000 });
  return page.evaluate((r) => { const a = document.querySelector(`${r} .ask`) || document.querySelector(`${r}.ask`); return { ...a.__ask, q: a.querySelector('.ask-q').textContent }; }, root);
}
async function give(page, root, value, typed) {
  if (typed) {
    for (const ch of String(value).replace(/[^0-9]/g, '')) await page.click(`${root} .ask-pad button[data-k="${ch}"]`);
    await page.click(`${root} .ask-pad button[data-k="ok"]`);
  } else {
    const sel = `${root} .ask-c[data-c="${String(value).replace(/"/g, '\\"')}"]`;
    await page.waitForSelector(`${sel}:not([disabled])`, { timeout: 6000 });
    await page.click(sel);
  }
}
// Answer the showing question correctly. Returns the question info.
async function answer(page, root) { const a = await info(page, root); await give(page, root, a.answer, a.typed); return a; }
// Give a wrong answer to the showing question.
async function wrong(page, root) {
  const a = await info(page, root);
  if (a.typed) await give(page, root, String(Number(a.answer.replace(/[^0-9]/g, '')) + 1), true);
  else {
    const c = await page.evaluate((r) => [...document.querySelectorAll(`${r} .ask-c:not(.wrong)`)].map((b) => b.dataset.c), root);
    await give(page, root, c.find((x) => x !== a.answer), false);
  }
  return a;
}
module.exports = { info, answer, wrong };
