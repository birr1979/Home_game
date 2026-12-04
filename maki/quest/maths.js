// Star Quest maths: Times Tables, built so a table is LEARNED, not just tested.
//   Pick a table (2–12) → 👀 Learn: dot pictures + skip counting + a trick for that table
//                        → ✏️ Practise: fill the ladder 1–10 in order (each answer is n more than the last)
//                        → 🏆 Challenge: 10 mixed facts, typed (turn-around and missing-number facts too)
//   The Times Grid shows every table she has mastered; tap any square to hear the fact.
//   Answers are typed on a number pad (shared/ask.js): two wrong → "No guessing!" and a new fact.
const Maths = (() => {
  'use strict';

  const TIPS = {
    2: 'Times 2 is <b>doubling</b>: 2 × 7 is 7 + 7 = 14.',
    3: 'Count in threes: 3, 6, 9, 12… The digits of every answer add up to 3, 6 or 9 (like 2 + 7 = 9 for 27).',
    4: 'Times 4 is <b>double, then double again</b>: 4 × 6 → 12 → 24.',
    5: 'Every answer ends in <b>5 or 0</b>. It is half of times 10: 5 × 8 is half of 80 = 40.',
    6: 'Do times 5, then add one more group: 6 × 7 = 35 + 7 = 42.',
    7: 'Remember <b>5, 6, 7, 8</b>: 56 = 7 × 8. Then count on or back by 7.',
    8: 'Double, double, double: 8 × 3 → 6 → 12 → 24.',
    9: 'The tens digit is <b>one less</b> than the number, and the two digits add up to 9: 9 × 6 = 54 (5 + 4 = 9).',
    10: 'Just put a <b>0</b> on the end: 10 × 7 = 70.',
    11: 'Up to 9, write the digit twice: 11 × 4 = 44. Then 11 × 10 = 110.',
    12: 'Do times 10, then add times 2: 12 × 6 = 60 + 12 = 72.',
  };
  const TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  function create(h) {
    const { el, sfx, award, store, speak, rand, shuffle } = h;
    const level = (n) => store.get(`times-${n}`, 0); // 0–3 stars won in that table's challenge

    function startTimes(view) {
      const box = el('div', 'game-card mt-card');
      view.append(box);
      let asker = null, timers = [];
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));
      const stop = () => { if (asker) { asker.destroy(); asker = null; } timers.forEach(clearTimeout); timers = []; };
      const $b = (s) => box.querySelector(s);

      /* ---------- Home: pick a table + the Times Grid ---------- */
      function home() {
        stop();
        const mastered = TABLES.filter((n) => level(n) >= 3).length;
        box.innerHTML = `<h2>Times Tables ✖️</h2>
          <p class="note">Pick a table. <b>Learn</b> it 👀, <b>practise</b> it ✏️, then win the <b>challenge</b> 🏆.</p>
          <div class="mt-tables">${TABLES.map((n) => `<button class="mt-table l${level(n)}" data-n="${n}"><b>× ${n}</b><span>${'⭐'.repeat(level(n))}<i>${'☆'.repeat(3 - level(n))}</i></span></button>`).join('')}
            <button class="mt-table mix" data-n="mix"><b>🎲 Mix</b><span>best ${store.get('times-mixbest', 0)}/10</span></button></div>
          <p class="note">🏅 Mastered: <b>${mastered}</b> of ${TABLES.length} tables (3 ⭐ in a challenge)</p>
          <details class="mt-griddoc"><summary>🔢 Times Grid: tap a square to hear it</summary>
            <p class="mt-gridsay" aria-live="polite">Gold rows are tables you have mastered.</p>
            <div class="mt-grid">${gridHTML()}</div>
            <p class="note">💡 <b>Turn-around facts:</b> 3 × 7 is the same as 7 × 3. Learn one, you get both free!</p>
          </details>`;
        box.querySelectorAll('.mt-table').forEach((b) => b.addEventListener('click', () => { sfx('pick'); if (b.dataset.n === 'mix') challenge('mix'); else table(+b.dataset.n); }));
        box.querySelectorAll('.mt-cell').forEach((c) => c.addEventListener('click', () => {
          const a = +c.dataset.a, b = +c.dataset.b;
          box.querySelectorAll('.mt-cell').forEach((x) => {
            x.classList.toggle('area', +x.dataset.a <= a && +x.dataset.b <= b);
            x.classList.toggle('on', x === c);
          });
          $b('.mt-gridsay').innerHTML = `<b>${a} × ${b} = ${a * b}</b> · ${a} rows of ${b} squares`;
          speak(`${a} times ${b} is ${a * b}`);
        }));
      }
      function gridHTML() {
        let s = '<span class="mt-h">×</span>';
        for (let b = 1; b <= 10; b++) s += `<span class="mt-h">${b}</span>`;
        for (let a = 1; a <= 10; a++) {
          s += `<span class="mt-h">${a}</span>`;
          for (let b = 1; b <= 10; b++) {
            const gold = (a >= 2 && level(a) >= 3) || (b >= 2 && level(b) >= 3);
            s += `<button class="mt-cell${gold ? ' gold' : ''}" data-a="${a}" data-b="${b}">${a * b}</button>`;
          }
        }
        return s;
      }

      /* ---------- One table: tip + the three steps ---------- */
      function table(n) {
        stop();
        box.innerHTML = `<button class="mt-back">← All tables</button><h2>The ${n} times table</h2>
          <p class="mt-tip">💡 ${TIPS[n]}</p>
          <div class="mt-steps">
            <button data-s="learn"><b>👀</b>1. Learn<span>pictures + counting</span></button>
            <button data-s="practise"><b>✏️</b>2. Practise<span>fill the ladder</span></button>
            <button data-s="challenge"><b>🏆</b>3. Challenge<span>${level(n) ? `best ${'⭐'.repeat(level(n))}` : '10 mixed facts'}</span></button>
          </div>`;
        $b('.mt-back').addEventListener('click', home);
        box.querySelectorAll('.mt-steps button').forEach((b) => b.addEventListener('click', () => {
          sfx('pick');
          ({ learn, practise, challenge })[b.dataset.s](n);
        }));
      }

      /* ---------- 👀 Learn: k groups of n dots, skip counting along the way ---------- */
      function learn(n) {
        stop();
        let k = 1;
        box.innerHTML = `<button class="mt-back">← × ${n}</button>
          <div class="mt-eq"></div><p class="mt-groups"></p><div class="mt-dots"></div>
          <div class="mt-skip"></div>
          <div class="mt-nav"><button class="mt-prev">◀</button><button class="mt-next go-btn">Next ▶</button></div>`;
        $b('.mt-back').addEventListener('click', () => table(n));
        function draw() {
          const p = n * k;
          $b('.mt-eq').innerHTML = `${n} × ${k} = <b>${p}</b>`;
          $b('.mt-groups').textContent = `${k} group${k === 1 ? '' : 's'} of ${n}`;
          $b('.mt-dots').innerHTML = Array.from({ length: k }, (_, r) => `<div class="mt-row${r === k - 1 ? ' new' : ''}">${'<i></i>'.repeat(n)}</div>`).join('');
          $b('.mt-dots').style.setProperty('--n', n);
          $b('.mt-skip').innerHTML = Array.from({ length: 10 }, (_, i) => `<span class="${i < k - 1 ? 'seen' : i === k - 1 ? 'now' : ''}">${i < k ? n * (i + 1) : '?'}</span>`).join('');
          $b('.mt-prev').disabled = k === 1;
          $b('.mt-next').textContent = k === 10 ? 'Now practise ✏️' : 'Next ▶';
          speak(`${n} times ${k} is ${p}`);
        }
        $b('.mt-prev').addEventListener('click', () => { if (k > 1) { k--; sfx('pick'); draw(); } });
        $b('.mt-next').addEventListener('click', () => { if (k < 10) { k++; sfx('pick'); draw(); } else practise(n); });
        draw();
      }

      /* ---------- ✏️ Practise: fill the ladder ---------- */
      function practise(n) {
        stop();
        const filled = new Set();
        let cur = 0, first = 0;
        box.innerHTML = `<button class="mt-back">← × ${n}</button>
          <div class="mt-pr"><ol class="mt-ladder">${Array.from({ length: 10 }, (_, i) => `<li data-k="${i + 1}">${n} × ${i + 1} = <b>?</b></li>`).join('')}</ol>
          <div><p class="mt-hint">Each answer is <b>${n} more</b> than the one before. Count on!</p><div class="mt-ask"></div></div></div>`;
        $b('.mt-back').addEventListener('click', () => table(n));
        const mark = () => box.querySelectorAll('.mt-ladder li').forEach((li) => li.classList.toggle('cur', +li.dataset.k === cur));
        const opts = {
          sfx,
          next() {
            const open = Array.from({ length: 10 }, (_, i) => i + 1).filter((k) => !filled.has(k));
            // In order; after "No guessing" (current one still open) jump to a different fact.
            cur = cur && !filled.has(cur) && open.length > 1 ? shuffle(open.filter((k) => k !== cur))[0] : open[0];
            mark();
            return { q: `${n} × ${cur} = ?`, a: String(n * cur) };
          },
          onRight({ firstTry }) {
            if (firstTry) first++;
            filled.add(cur);
            const li = $b(`.mt-ladder li[data-k="${cur}"]`);
            li.querySelector('b').textContent = n * cur; li.classList.add('done');
            asker.destroy(); asker = null;
            if (filled.size < 10) { asker = Ask.mount($b('.mt-ask'), opts); return; }
            cur = 0; mark();
            award(1, `× ${n} ladder`); sfx('win');
            $b('.mt-ask').innerHTML = `<p class="result">Ladder full! ${first} of 10 first time.</p>
              <p class="note">Say it out loud: ${Array.from({ length: 10 }, (_, i) => n * (i + 1)).join(', ')}.</p><button class="go-btn">Challenge 🏆</button>`;
            $b('.mt-ask .go-btn').addEventListener('click', () => challenge(n));
          },
        };
        asker = Ask.mount($b('.mt-ask'), opts);
      }

      /* ---------- 🏆 Challenge: 10 facts, mixed up ---------- */
      function challenge(n) {
        stop();
        const mix = n === 'mix';
        let k = 0, first = 0, ks = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
        box.innerHTML = `<button class="mt-back">${mix ? '← All tables' : `← × ${n}`}</button>
          <div class="sg-top"><span class="mt-count"></span><span class="mt-first"></span></div><div class="mt-ask"></div>`;
        $b('.mt-back').addEventListener('click', () => (mix ? home() : table(n)));
        function fact() {
          const t = mix ? rand(2, 10) : n;
          const b = mix ? rand(2, 10) : (ks.length ? ks.pop() : rand(1, 10));
          const form = rand(1, 10);
          if (form <= 2) return { q: `${t} × ? = ${t * b}`, a: String(b) }; // missing number
          if (form <= 4) return { q: `${b} × ${t} = ?`, a: String(t * b) }; // turn-around
          return { q: `${t} × ${b} = ?`, a: String(t * b) };
        }
        function one() {
          if (k >= 10) return done();
          k++;
          $b('.mt-count').textContent = `Fact ${k} / 10`;
          $b('.mt-first').textContent = `✅ ${first}`;
          if (asker) asker.destroy();
          asker = Ask.mount($b('.mt-ask'), {
            sfx, next: fact,
            onRight({ firstTry }) { if (firstTry) first++; later(one, 350); },
          });
        }
        function done() {
          asker.destroy(); asker = null;
          const got = first >= 10 ? 3 : first >= 8 ? 2 : 1;
          let extra = '';
          if (mix) { if (first > store.get('times-mixbest', 0)) store.set('times-mixbest', first); } else if (got > level(n)) {
            store.set(`times-${n}`, got);
            if (got === 3) extra = `<p class="result mt-master">🏅 You mastered the ${n} times table!</p>`;
          }
          award(got, mix ? 'Times Mix' : `× ${n} challenge`); sfx('win');
          $b('.mt-ask').innerHTML = `<h2>${'⭐'.repeat(got)}</h2>${extra}<p class="result"><b>${first}</b> of 10 right first time.</p>
            <p class="note">${first === 10 ? 'Perfect! Lightning brain! ⚡' : '3 ⭐ needs all 10 first time. Learn the tricky ones, then try again!'}</p>
            <button class="go-btn">${mix ? 'Play again ↻' : 'Try again ↻'}</button>`;
          $b('.mt-ask .go-btn').addEventListener('click', () => challenge(n));
        }
        one();
      }

      home();
      window.__times = { home, table, learn, practise, challenge };
      return () => { stop(); if ('speechSynthesis' in window) speechSynthesis.cancel(); };
    }

    return [
      { id: 'times', group: 'Maths', icon: '✖️', title: 'Times Tables', skill: 'Multiplication', color: '#ffd6a5', blurb: 'Learn each table with pictures and tricks, then catch every fact!', start: startTimes, wide: true },
    ];
  }

  return { create, TIPS, TABLES };
})();
