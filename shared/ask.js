// Ask: one question with the "no guessing" rules, used by Maki's and Nati's games.
//   - A question with choices (q.c) shows them only after a short "read it first" moment.
//   - A question without choices is answered by typing it on a number pad (no options to try one by one).
//   - Two wrong answers: "No guessing!" and a NEW question replaces it (no first-try credit).
// Ask.mount(el, { next, onRight, sfx, dark }) → { destroy }
//   next(): returns { q, a, c? }      onRight({ firstTry, swaps }) is called once, when answered right.
'use strict';

const Ask = (() => {
  const norm = (s) => String(s).toLowerCase().replace(/[,\s]/g, '').replace(/[’]/g, "'");

  function mount(el, opts) {
    const { next, onRight, sfx = () => {}, dark = false } = opts;
    let q = null, wrong = 0, swaps = 0, firstTry = true, typed = '', timers = [], done = false;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    el.classList.add('ask');
    el.classList.toggle('dark', dark);

    function show() {
      q = next();
      wrong = 0; typed = '';
      el.__ask = { answer: q.a, typed: !q.c }; // for tests
      const isTyped = !q.c;
      el.innerHTML = `<p class="ask-q"></p>
        ${isTyped
          ? `<div class="ask-typed" aria-live="polite"><span class="ask-val"></span><span class="ask-caret"></span></div>
             <div class="ask-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-k="${n}">${n}</button>`).join('')}
             <button data-k="back" aria-label="Delete">⌫</button><button data-k="0">0</button><button data-k="ok" class="ok" aria-label="Check">✓</button></div>`
          : `<div class="ask-read"><i></i></div><div class="ask-choices"></div>`}
        <p class="ask-fb"></p>`;
      el.querySelector('.ask-q').textContent = q.q;
      if (isTyped) {
        el.querySelectorAll('.ask-pad button').forEach((b) => b.addEventListener('click', () => key(b.dataset.k)));
        el.querySelector('.ask-fb').textContent = 'Work it out, then type the answer.';
      } else {
        const box = el.querySelector('.ask-choices');
        for (const c of q.c) {
          const b = document.createElement('button');
          b.className = 'ask-c'; b.textContent = c; b.dataset.c = c; b.disabled = true;
          b.addEventListener('click', () => check(c, b));
          box.append(b);
        }
        // Read first: the buttons wake up after a moment that grows with the question length.
        const ms = Math.min(3000, 900 + q.q.length * 22);
        const bar = el.querySelector('.ask-read i');
        bar.style.transition = `width ${ms}ms linear`;
        requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = '100%'; }));
        el.querySelector('.ask-fb').textContent = 'Read it first… 👀';
        later(() => {
          if (done) return;
          box.querySelectorAll('.ask-c:not(.wrong)').forEach((b) => { b.disabled = false; });
          el.querySelector('.ask-read').classList.add('ready');
          el.querySelector('.ask-fb').textContent = 'Now choose!';
        }, ms);
      }
    }

    function key(k) {
      if (done || !q || q.c) return;
      if (k === 'back') typed = typed.slice(0, -1);
      else if (k === 'ok') { if (typed) check(typed, null); return; }
      else if (typed.length < 9) typed += k;
      el.querySelector('.ask-val').textContent = typed;
      sfx('pick');
    }
    const onKey = (e) => {
      if (done || !q || q.c || !el.isConnected) return;
      if (/^[0-9]$/.test(e.key)) key(e.key);
      else if (e.key === 'Backspace') key('back');
      else if (e.key === 'Enter') key('ok');
      else return;
      e.preventDefault();
    };
    addEventListener('keydown', onKey);

    function check(value, btn) {
      if (done) return;
      const fb = el.querySelector('.ask-fb');
      if (norm(value) === norm(q.a)) {
        done = true;
        sfx('right');
        if (btn) btn.classList.add('right');
        else el.querySelector('.ask-typed').classList.add('right');
        fb.textContent = firstTry ? 'Yes! First try! 🎉' : 'Yes! 🎉';
        later(() => onRight({ firstTry, swaps }), 650);
        return;
      }
      wrong++;
      sfx('wrong');
      if (btn) { btn.classList.add('wrong'); btn.disabled = true; } else {
        const t = el.querySelector('.ask-typed'); t.classList.remove('wrong'); void t.offsetWidth; t.classList.add('wrong');
        typed = ''; el.querySelector('.ask-val').textContent = '';
      }
      if (wrong >= 2) {
        firstTry = false; swaps++;
        el.querySelectorAll('.ask-c').forEach((b) => { b.disabled = true; });
        fb.innerHTML = '<b>🙅 No guessing!</b> Here is a new question. Read every word, then think.';
        el.classList.add('swap');
        later(() => { el.classList.remove('swap'); show(); }, 2200);
      } else {
        firstTry = false;
        fb.textContent = q.c ? 'Not quite. Read it again slowly. 🔍' : 'Not quite. Check your working and try again. ✏️';
      }
    }

    show();
    return {
      destroy() { done = true; timers.forEach(clearTimeout); removeEventListener('keydown', onKey); },
    };
  }

  // Tests: answer whatever question is showing inside root (types it or taps the right choice).
  function answerFor(root) { const a = root.querySelector('.ask'); return a && a.__ask; }

  return { mount, answerFor, norm };
})();
