// Tech Lab (Nati): Code the Striker, Typing Trainer, Logic Gates, Binary Bits, Secret Codes, Tech Quiz.
'use strict';

Arena.start({
  prefix: 'nati',
  appId: 'tech',
  kid: { icon: '⚽', name: 'Nati' },
  app: { icon: '💻', title: 'Tech Lab' },
  logo: 'Tech <span>Lab</span>',
  groups: ['Coding', 'How Computers Think', 'Tech Smarts'],
  badges: [[5, '🥉', 'Rookie'], [15, '🥈', 'First Team'], [30, '🥇', 'Captain'], [60, '🏆', 'Champion'], [100, '👑', 'Legend']],
  intro: 'For grown-ups: Code the Striker teaches sequences, planning and loops (×2, ×3 repeat blocks). Binary Bits shows how computers store numbers. '
    + 'Secret Codes is a Caesar cipher, the first step towards real cryptography. Stars are shared with Football Club.',
  // Daily Challenges (3 a day, shared/arena.js). 'stars' = stars won in that game.
  challenges: [
    { id: 'code3', game: 'code', icon: '🤖', text: 'Get 3 ⭐ on a Code the Striker level', test: (e) => e.type === 'stars' && e.n >= 3 },
    { id: 'type12', game: 'typing', icon: '⌨️', text: 'Type 12+ words a minute with 95% right', test: (e) => e.type === 'typing' && e.wpm >= 12 && e.acc >= 95 },
    { id: 'type100', game: 'typing', icon: '🎯', text: 'Finish a typing lesson with 100% right keys', test: (e) => e.type === 'typing' && e.acc >= 100 },
    { id: 'logic3', game: 'logic', icon: '💡', text: 'Get 3 ⭐ in Logic Gates', test: (e) => e.type === 'stars' && e.n >= 3 },
    { id: 'binary3', game: 'binary', icon: '🔢', text: 'Get 3 ⭐ in Binary Bits', test: (e) => e.type === 'stars' && e.n >= 3 },
    { id: 'cipher3', game: 'cipher', icon: '🔐', text: 'Get 3 ⭐ in Secret Codes', test: (e) => e.type === 'stars' && e.n >= 3 },
    { id: 'quiz3', game: 'quiz', icon: '🧠', text: 'Get 3 ⭐ in the Tech Quiz', test: (e) => e.type === 'stars' && e.n >= 3 },
  ],
  games(h) {
    const { el, sfx, award, report, store, rand, shuffle, pick, quizRound } = h;

    /* ---------- Binary Bits ---------- */
    function startBinary(view) {
      const box = el('div', 'game-card');
      view.append(box);
      let asker = null, timers = [];
      function intro() {
        box.innerHTML = `<h2>Binary Bits 🔢</h2>
          <p class="note">Computers count with only 0 and 1. Each card is a <b>bit</b>. When a bit is ON (1), you add the number on it.</p>
          <div class="bn-demo">${[8, 4, 2, 1].map((v, i) => `<span class="bn-card${[1, 0, 1, 1][i] ? ' on' : ''}"><b>${v}</b><i>${[1, 0, 1, 1][i]}</i></span>`).join('')}<span class="bn-eq">= 8 + 2 + 1 = <b>11</b></span></div>
          <p class="note">10 rounds: first you <b>build</b> numbers, then you <b>read</b> them.</p>
          <button class="go-btn">Start ▶</button>`;
        box.querySelector('.go-btn').addEventListener('click', play);
      }
      function play() {
        let r = 0, first = 0;
        const round = () => {
          if (r >= 10) return done();
          r++;
          const bits = r <= 3 ? 4 : r <= 7 ? 5 : 6;
          const vals = Array.from({ length: bits }, (_, i) => 2 ** (bits - 1 - i));
          return r % 2 ? build(vals) : read(vals);
        };
        function build(vals) {
          let target = rand(3, 2 ** vals.length - 1), tries = 0;
          const on = vals.map(() => false);
          box.innerHTML = `<div class="sg-top"><span>Round ${r} / 10 · Build it</span><span>✅ ${first}</span></div>
            <p class="bn-q">Make <b class="bn-target">${target}</b></p>
            <div class="bn-row">${vals.map((v, i) => `<button class="bn-card" data-i="${i}"><b>${v}</b><i>0</i></button>`).join('')}</div>
            <p class="bn-sum">Bits: <b class="bn-bits">${'0'.repeat(vals.length)}</b> · Total: <b class="bn-total">0</b></p>
            <button class="go-btn bn-check">Check ✓</button><p class="sg-msg bn-msg"></p>`;
          const show = () => {
            box.querySelectorAll('.bn-card').forEach((c, i) => { c.classList.toggle('on', on[i]); c.querySelector('i').textContent = on[i] ? 1 : 0; });
            box.querySelector('.bn-bits').textContent = on.map((b) => (b ? 1 : 0)).join('');
            box.querySelector('.bn-total').textContent = vals.reduce((s, v, i) => s + (on[i] ? v : 0), 0);
          };
          box.querySelectorAll('.bn-card').forEach((c) => c.addEventListener('click', () => { on[+c.dataset.i] = !on[+c.dataset.i]; sfx('tick'); show(); }));
          box.querySelector('.bn-check').addEventListener('click', () => {
            const total = vals.reduce((s, v, i) => s + (on[i] ? v : 0), 0), msg = box.querySelector('.bn-msg');
            if (total === target) {
              if (tries === 0) first++;
              sfx('right'); msg.textContent = `Yes! ${target} in binary is ${on.map((b) => (b ? 1 : 0)).join('')}`;
              box.querySelector('.bn-check').disabled = true;
              timers.push(setTimeout(round, 1300));
              return;
            }
            tries++; sfx('wrong');
            if (tries >= 2) {
              msg.innerHTML = '<b>🙅 No guessing!</b> Start with the biggest card that fits, then add smaller ones. New number:';
              target = rand(3, 2 ** vals.length - 1); tries = 1; // the new number earns no first-try point
              box.querySelector('.bn-target').textContent = target;
            } else msg.textContent = `Total is ${total}, not ${target}. Try again!`;
          });
          show();
        }
        function read(vals) {
          box.innerHTML = `<div class="sg-top"><span>Round ${r} / 10 · Read it</span><span>✅ ${first}</span></div>
            <div class="bn-row bn-show"></div><div class="bn-ask"></div>`;
          const row = box.querySelector('.bn-show');
          asker = Ask.mount(box.querySelector('.bn-ask'), {
            sfx,
            next() {
              const n = rand(3, 2 ** vals.length - 1), bits = vals.map((v) => (n & v ? 1 : 0));
              row.innerHTML = vals.map((v, i) => `<span class="bn-card${bits[i] ? ' on' : ''}"><b>${v}</b><i>${bits[i]}</i></span>`).join('');
              return { q: `What number is ${bits.join('')} in binary?`, a: String(n) };
            },
            onRight({ firstTry }) { asker.destroy(); asker = null; if (firstTry) first++; round(); },
          });
        }
        function done() {
          const got = first >= 9 ? 3 : first >= 6 ? 2 : 1;
          award(got, 'Binary Bits'); sfx('win');
          box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2><p class="result"><b>${first}</b> of 10 right first time.</p>
            <p class="note">Fun fact: 8 bits make 1 byte, which can count from 0 to 255!</p><button class="go-btn">Play again ↻</button>`;
          box.querySelector('.go-btn').addEventListener('click', play);
        }
        round();
      }
      intro();
      return () => { timers.forEach(clearTimeout); if (asker) asker.destroy(); };
    }

    /* ---------- Secret Codes (Caesar cipher) ---------- */
    const MESSAGES = ['GOAL', 'PASS THE BALL', 'TEAMWORK WINS', 'KEEP YOUR EYES ON THE BALL', 'PRACTICE MAKES PERFECT', 'CODE IS FUN',
      'HAT TRICK HERO', 'ROBOTS NEED CODE', 'NEVER GIVE UP', 'THE KEEPER DIVED LEFT', 'MEET AT THE PITCH', 'SHOOT FOR THE STARS',
      'DEFENDERS WIN TITLES', 'TRAIN HARD PLAY SMART', 'THE STRIKER SCORES', 'BITS AND BYTES'];
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const shift = (text, k) => text.replace(/[A-Z]/g, (ch) => A[(A.indexOf(ch) + k + 26) % 26]);
    function startCipher(view) {
      const box = el('div', 'game-card');
      view.append(box);
      let timers = [];
      function intro() {
        box.innerHTML = `<h2>Secret Codes 🔐</h2>
          <p class="note">Spies (and computers) hide messages with codes. In a <b>Caesar code</b>, every letter moves along the alphabet.
          With shift 3: A→D, B→E, C→F…</p>
          <p class="note">To crack it, move each letter <b>back</b>. 6 secret messages. Type your answer.</p>
          <button class="go-btn">Start ▶</button>`;
        box.querySelector('.go-btn').addEventListener('click', play);
      }
      function play() {
        const shifts = [1, 2, 3, 3, 4, 5], msgs = shuffle(MESSAGES);
        let r = 0, first = 0, mi = 0;
        function round() {
          if (r >= shifts.length) return done();
          const k = shifts[r]; r++;
          let plain = msgs[mi++ % msgs.length], tries = 0;
          box.innerHTML = `<div class="sg-top"><span>Message ${r} / ${shifts.length}</span><span>✅ ${first}</span></div>
            <p class="note">This message was coded with <b>shift ${k}</b>. Move every letter ${k} back.</p>
            <p class="cp-code"></p>
            <details class="cp-wheel"><summary>🧭 Show the decoder strip</summary><div class="cp-strip"></div></details>
            <input class="cp-in" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Type the secret message">
            <button class="go-btn cp-check">Crack it ✓</button><p class="sg-msg cp-msg"></p>`;
          const code = box.querySelector('.cp-code'), input = box.querySelector('.cp-in'), msg = box.querySelector('.cp-msg');
          const draw = () => {
            code.textContent = shift(plain, k);
            box.querySelector('.cp-strip').innerHTML = `<div>${[...A].map((c) => `<span>${shift(c, k)}</span>`).join('')}</div><div>${[...A].map((c) => `<span>${c}</span>`).join('')}</div>`;
          };
          draw();
          const check = () => {
            const guess = input.value.toUpperCase().replace(/[^A-Z]/g, '');
            if (!guess) return;
            if (guess === plain.replace(/[^A-Z]/g, '')) {
              if (tries === 0) first++;
              sfx('right'); msg.textContent = `Cracked! "${plain}" 🔓`;
              input.disabled = true; box.querySelector('.cp-check').disabled = true;
              timers.push(setTimeout(round, 1600));
              return;
            }
            tries++; sfx('wrong');
            if (tries >= 2) {
              msg.innerHTML = '<b>🙅 No guessing!</b> Decode it letter by letter. Here is a new message:';
              plain = msgs[mi++ % msgs.length]; tries = 1; input.value = ''; draw();
            } else msg.textContent = 'Not quite. Check each letter again.';
          };
          box.querySelector('.cp-check').addEventListener('click', check);
          input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
        }
        function done() {
          const got = first >= 6 ? 3 : first >= 4 ? 2 : 1;
          award(got, 'Secret Codes'); sfx('win');
          box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2><p class="result"><b>${first}</b> of 6 cracked first time.</p>
            <p class="note">Real computers use much harder codes (encryption) to keep your passwords and messages safe.</p><button class="go-btn">Play again ↻</button>`;
          box.querySelector('.go-btn').addEventListener('click', play);
        }
        round();
      }
      intro();
      return () => timers.forEach(clearTimeout);
    }

    /* ---------- Logic Gates: set the switches so the bulb lights (test only twice, then a new circuit) ---------- */
    const NAMES = 'ABC';
    const evalG = (g, v) => (g.op === 'IN' ? v[g.k] : g.op === 'NOT' ? !evalG(g.a, v) : g.op === 'AND' ? evalG(g.a, v) && evalG(g.b, v) : evalG(g.a, v) || evalG(g.b, v));
    const used = (g, s = new Set()) => { if (g.op === 'IN') s.add(g.k); else { used(g.a, s); if (g.b) used(g.b, s); } return s; };
    function gen(n, depth) {
      const leaf = () => { const x = { op: 'IN', k: rand(0, n - 1) }; return Math.random() < 0.3 ? { op: 'NOT', a: x } : x; };
      const build = (d) => {
        if (d === 0) return leaf();
        const g = { op: Math.random() < 0.5 ? 'AND' : 'OR', a: build(d - 1), b: build(rand(0, d - 1)) };
        return Math.random() < 0.18 ? { op: 'NOT', a: g } : g;
      };
      const all = [...Array(2 ** n)].map((_, m) => [...Array(n)].map((_, i) => !!(m & (1 << i))));
      const table = (x) => all.map((v) => (evalG(x, v) ? 1 : 0)).join('');
      // Every gate must matter: its two sides differ, and it is not always ON or always OFF.
      const tidy = (x) => x.op === 'IN' || (x.op === 'NOT' ? x.a.op !== 'NOT' && tidy(x.a)
        : table(x.a) !== table(x.b) && !/^(0+|1+)$/.test(table(x)) && table(x) !== table(x.a) && table(x) !== table(x.b) && tidy(x.a) && tidy(x.b));
      for (let t = 0; t < 2000; t++) {
        const g = build(depth);
        if (used(g).size !== n || !tidy(g)) continue;
        const on = [...table(g)].filter((c) => c === '1').length;
        if (on >= 1 && on <= 2 ** n / 2) return g; // at least one way, and most switch settings fail: think it through
      }
      return { op: 'AND', a: { op: 'IN', k: 0 }, b: { op: 'NOT', a: { op: 'IN', k: 1 } } };
    }
    const html = (g, top = true) => {
      if (g.op === 'IN') return `<span class="lg-in">${NAMES[g.k]}</span>`;
      if (g.op === 'NOT') return `<span class="lg-gate not">NOT</span> ${html(g.a, false)}`;
      const s = `${html(g.a, false)} <span class="lg-gate ${g.op.toLowerCase()}">${g.op}</span> ${html(g.b, false)}`;
      return top ? s : `<span class="lg-par">(</span>${s}<span class="lg-par">)</span>`;
    };
    function startLogic(view) {
      const box = el('div', 'game-card');
      view.append(box);
      const timers = [];
      function intro() {
        box.innerHTML = `<h2>Logic Gates 💡</h2>
          <p class="note">Computer chips are made of billions of tiny <b>gates</b>. Each one decides ON or OFF:</p>
          <div class="lg-rules"><div><span class="lg-gate and">AND</span> ON only if <b>both</b> sides are ON</div>
          <div><span class="lg-gate or">OR</span> ON if <b>at least one</b> side is ON</div>
          <div><span class="lg-gate not">NOT</span> flips it: ON ↔ OFF</div></div>
          <p class="note">Set the switches so the bulb lights up, then press <b>Test</b>. Work it out first: two failed tests and you get a new circuit!</p>
          <button class="go-btn">Start ▶</button>`;
        box.querySelector('.go-btn').addEventListener('click', play);
      }
      function play() {
        let r = 0, first = 0;
        function round(swap) {
          if (!swap) r++;
          if (r > 10) return done();
          const n = r <= 3 ? 2 : r <= 6 ? (r % 2 ? 3 : 2) : 3, depth = r <= 2 ? 1 : 2;
          const g = gen(n, depth), sw = Array(n).fill(false);
          let tests = 0, credit = !swap, over = false;
          box.innerHTML = `<div class="sg-top"><span>Circuit ${r} / 10</span><span>✅ ${first}</span></div>
            <p class="lg-expr">💡 = ${html(g)}</p>
            <div class="lg-switches">${sw.map((_, i) => `<button class="lg-sw" data-i="${i}"><b>${NAMES[i]}</b><span>OFF</span></button>`).join('')}</div>
            <div class="lg-bulb">💡</div>
            <button class="go-btn lg-test">Test ⚡</button><p class="sg-msg lg-msg">${swap ? '<b>🙅 No guessing!</b> New circuit. Work out each gate, then test.' : 'Which switches must be ON?'}</p>`;
          box.__lg = { g, n, evalG }; // for tests
          const msg = box.querySelector('.lg-msg'), bulb = box.querySelector('.lg-bulb');
          box.querySelectorAll('.lg-sw').forEach((b) => b.addEventListener('click', () => {
            if (over) return;
            const i = +b.dataset.i; sw[i] = !sw[i];
            b.classList.toggle('on', sw[i]); b.querySelector('span').textContent = sw[i] ? 'ON' : 'OFF';
            bulb.className = 'lg-bulb'; sfx('tick');
          }));
          box.querySelector('.lg-test').addEventListener('click', () => {
            if (over) return;
            if (evalG(g, sw)) {
              over = true;
              if (credit && tests === 0) first++;
              bulb.className = 'lg-bulb lit'; sfx('right');
              msg.textContent = `It lights! ${sw.map((v, i) => `${NAMES[i]} ${v ? 'ON' : 'OFF'}`).join(', ')} ✨`;
              timers.push(setTimeout(() => round(false), 1500));
              return;
            }
            tests++; bulb.className = 'lg-bulb dark'; sfx('wrong');
            if (tests >= 2) { over = true; timers.push(setTimeout(() => round(true), 1600)); msg.innerHTML = '<b>🙅 No guessing!</b> Here comes a new circuit…'; } else msg.textContent = 'Still dark. Work out each gate from the inside out.';
          });
        }
        function done() {
          const got = first >= 9 ? 3 : first >= 6 ? 2 : 1;
          award(got, 'Logic Gates'); sfx('win');
          box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2><p class="result"><b>${first}</b> of 10 lit on the first test.</p>
            <p class="note">Fun fact: gates like these, joined together, can add numbers. That is how a computer does maths!</p><button class="go-btn">Play again ↻</button>`;
          box.querySelector('.go-btn').addEventListener('click', play);
        }
        round(false);
      }
      intro();
      return () => timers.forEach(clearTimeout);
    }

    /* ---------- Typing Trainer: touch typing, one row at a time ---------- */
    // Which finger presses each key (0–3 left pinky→index, 4–7 right index→pinky). Colours match on the keyboard.
    const FINGER = {};
    ['qaz', 'wsx', 'edc', 'rfvtgb', 'yhnujm', 'ik', 'ol', 'p'].forEach((ks, f) => [...ks].forEach((k) => { FINGER[k] = f; }));
    const FINGER_NAME = ['left little', 'left ring', 'left middle', 'left pointer', 'right pointer', 'right middle', 'right ring', 'right little'];
    const LESSONS = [
      { id: 'home', icon: '🏠', title: 'Home row', target: 8, tip: 'Rest your fingers on A S D F and J K L. Feel the bumps on F and J!',
        words: ['sad', 'dad', 'lad', 'add', 'all', 'ask', 'fall', 'flask', 'salad', 'glass', 'had', 'half', 'gas', 'lass', 'hall', 'flag', 'shall', 'jag', 'dash', 'gash'] },
      { id: 'top', icon: '⬆️', title: 'Top row', target: 10, tip: 'Reach UP from the home row, then come straight back home.',
        words: ['goal', 'player', 'keeper', 'sport', 'water', 'great', 'write', 'quiet', 'type', 'power', 'the', 'your', 'house', 'fast', 'skill', 'pass', 'shoot', 'easy', 'today', 'super', 'quite', 'first'] },
      { id: 'bottom', icon: '⬇️', title: 'Bottom row', target: 10, tip: 'Reach DOWN for Z X C V B N M. Keep your wrists still.',
        words: ['ball', 'match', 'coach', 'zoom', 'box', 'van', 'net', 'corner', 'volley', 'bench', 'captain', 'champion', 'computer', 'binary', 'cable', 'mouse', 'screen', 'button', 'maze', 'brave'] },
      { id: 'foot', icon: '⚽', title: 'Football lines', target: 12, tip: 'Whole sentences now. Do not rush: accuracy first, speed comes by itself.',
        lines: ['pass the ball to the winger', 'the keeper saved the penalty', 'we scored in the last minute', 'the coach drew a new plan', 'shoot low into the far corner',
          'the striker headed it in', 'our team never gives up', 'the fans sang all match long', 'a great save at the near post', 'he curled it into the top corner'] },
      { id: 'tech', icon: '💻', title: 'Coder lines', target: 14, tip: 'Real programmers type without looking. You can too!',
        lines: ['computers think in zeros and ones', 'a loop repeats the same steps', 'never share your password', 'the robot follows my code',
          'a bug is a mistake in the code', 'test your code and fix it', 'an if block makes a choice', 'the internet is many computers joined up'] },
    ];
    const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    function startTyping(view) {
      const box = el('div', 'game-card ty-card');
      view.append(box);
      let onKey = null;
      const $b = (q) => box.querySelector(q);
      const result = (id) => store.get(`type-${id}`, { stars: 0, wpm: 0 });
      const unlocked = (i) => i === 0 || result(LESSONS[i - 1].id).stars >= 2;
      const off = () => { if (onKey) removeEventListener('keydown', onKey); onKey = null; };
      function menu() {
        off();
        box.innerHTML = `<h2>Typing Trainer ⌨️</h2>
          <p class="note">Learn to type without looking, like a real coder. Each key has its own finger (same colour on the keyboard).
          Get 2 ⭐ in a lesson to unlock the next one.</p>
          <div class="ty-lessons">${LESSONS.map((L, i) => {
            const r = result(L.id), open = unlocked(i);
            return `<button class="ty-lesson" data-i="${i}" ${open ? '' : 'disabled'}><b>${open ? L.icon : '🔒'}</b>${L.title}
              <span>${r.stars ? `${'⭐'.repeat(r.stars)} · ${r.wpm} wpm` : `goal ${L.target} wpm`}</span></button>`;
          }).join('')}</div>`;
        box.querySelectorAll('.ty-lesson').forEach((b) => b.addEventListener('click', () => { sfx('pick'); play(+b.dataset.i); }));
      }
      function makeText(L) {
        if (L.lines) return shuffle(L.lines).slice(0, 2);
        return [0, 1, 2].map(() => shuffle(L.words).slice(0, 5).join(' '));
      }
      function play(i) {
        const L = LESSONS[i], lines = makeText(L);
        let li = 0, pos = 0, errors = 0, typed = 0, t0 = 0;
        box.innerHTML = `<div class="sg-top"><span>${L.icon} ${L.title}</span><span class="ty-stat"></span></div>
          <p class="note">💡 ${L.tip}</p>
          <div class="ty-line" aria-live="polite"></div><p class="ty-finger"></p>
          <div class="ty-keys">${KEY_ROWS.map((r) => `<div>${[...r].map((c) => `<button data-k="${c}" class="f${FINGER[c]}">${c}</button>`).join('')}</div>`).join('')}
            <div><button data-k=" " class="ty-space">space</button></div></div>
          <button class="ty-quit">← Lessons</button>`;
        $b('.ty-quit').addEventListener('click', menu);
        function draw() {
          const line = lines[li];
          $b('.ty-line').innerHTML = [...line].map((c, k) => `<span class="${k < pos ? 'done' : k === pos ? 'cur' : ''}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
          const want = line[pos];
          box.querySelectorAll('.ty-keys button').forEach((b) => b.classList.toggle('next', b.dataset.k === want));
          $b('.ty-finger').textContent = want === ' ' ? 'Space: either thumb 👍' : `Use your ${FINGER_NAME[FINGER[want]]} finger`;
          $b('.ty-stat').textContent = `Line ${li + 1}/${lines.length} · ${typed ? Math.round(((typed - errors) / typed) * 100) : 100}% right`;
        }
        function press(k) {
          const want = lines[li][pos];
          if (!t0) t0 = performance.now();
          typed++;
          const btn = box.querySelector(`.ty-keys button[data-k="${k === ' ' ? ' ' : k}"]`);
          if (k !== want) {
            errors++; sfx('bump');
            const cur = $b('.ty-line .cur'); if (cur) { cur.classList.remove('oops'); void cur.offsetWidth; cur.classList.add('oops'); }
            if (btn) { btn.classList.remove('oops'); void btn.offsetWidth; btn.classList.add('oops'); }
            draw(); return;
          }
          sfx('tick');
          pos++;
          if (pos >= lines[li].length) { li++; pos = 0; if (li >= lines.length) return finish(); sfx('gem'); }
          draw();
        }
        function finish() {
          off();
          const chars = lines.join(' ').length, mins = Math.max(0.05, (performance.now() - t0) / 60000);
          const wpm = Math.round(chars / 5 / mins), acc = Math.round(((typed - errors) / typed) * 100);
          const got = acc >= 95 && wpm >= L.target ? 3 : acc >= 90 ? 2 : 1;
          const r = result(L.id);
          store.set(`type-${L.id}`, { stars: Math.max(r.stars, got), wpm: Math.max(r.wpm, wpm) });
          report('typing', { lesson: L.id, wpm, acc });
          award(got, `Typing: ${L.title}`); sfx('win');
          const unlockedNow = got >= 2 && r.stars < 2 && i < LESSONS.length - 1;
          box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2>
            <div class="ty-score"><div><b>${wpm}</b>words / minute</div><div><b>${acc}%</b>right keys</div></div>
            <p class="note">${got === 3 ? 'Super fast AND accurate. Pro coder fingers! 🚀' : acc < 90 ? 'Slow down a little: hitting the right key matters more than speed.' : `Great accuracy! For 3 ⭐ reach ${L.target} words a minute.`}</p>
            ${unlockedNow ? `<p class="result">🔓 New lesson unlocked: ${LESSONS[i + 1].icon} ${LESSONS[i + 1].title}!</p>` : ''}
            <button class="go-btn ty-again">Again ↻</button> <button class="go-btn ty-menu">Lessons</button>`;
          $b('.ty-again').addEventListener('click', () => play(i));
          $b('.ty-menu').addEventListener('click', menu);
          window.__ty.last = { wpm, acc, got };
        }
        box.querySelectorAll('.ty-keys button').forEach((b) => b.addEventListener('click', () => press(b.dataset.k)));
        off();
        onKey = (e) => {
          if (!box.isConnected || e.ctrlKey || e.metaKey || e.altKey) return;
          const k = e.key.toLowerCase();
          if (k.length !== 1 || !/[a-z ]/.test(k)) return;
          e.preventDefault(); press(k);
        };
        addEventListener('keydown', onKey);
        window.__ty.cur = () => lines[li] && lines[li][pos];
        draw();
      }
      window.__ty = {};
      menu();
      return off;
    }

    return [
      { id: 'code', group: 'Coding', icon: '🤖', title: 'Code the Striker', skill: 'Coding · loops', color: '#b8f0c8', blurb: 'Program your striker to dribble past defenders and score', wide: true,
        start: (v) => Coder.mount(v, { theme: 'striker', levels: Coder.STRIKER_LEVELS, store, sfx, award, prefix: 'striker' }) },
      { id: 'typing', group: 'Coding', icon: '⌨️', title: 'Typing Trainer', skill: 'Touch typing', color: '#ffd6a5', blurb: 'Type without looking, like a real coder. Beat your speed!', start: startTyping },
      { id: 'logic', group: 'How Computers Think', icon: '💡', title: 'Logic Gates', skill: 'AND · OR · NOT', color: '#d0f4de', blurb: 'Flip the switches to light the bulb. Think like a chip!', start: startLogic },
      { id: 'binary', group: 'How Computers Think', icon: '🔢', title: 'Binary Bits', skill: 'Binary numbers', color: '#ffe066', blurb: 'Count like a computer with 0s and 1s', start: startBinary },
      { id: 'cipher', group: 'How Computers Think', icon: '🔐', title: 'Secret Codes', skill: 'Cryptography', color: '#ffc8dd', blurb: 'Crack coded messages like a spy', start: startCipher },
      {
        id: 'quiz', group: 'Tech Smarts', icon: '💡', title: 'Tech Quiz', skill: 'Computers · internet · AI', color: '#bde0fe', blurb: 'How computers, the internet and AI work, and staying safe online',
        start: (v) => quizRound(v, { title: 'Tech Quiz 💡', intro: '10 questions about computers, coding, the internet, AI and online safety. No guessing!', count: 10, label: 'Question', next: () => NatiBank.tech(), starsFor: (f) => (f >= 9 ? 3 : f >= 6 ? 2 : 1), bestKey: 'techquiz-best' }),
      },
    ];
  },
});
