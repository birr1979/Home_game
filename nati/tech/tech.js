// Tech Lab (Nati): Code the Striker, Binary Bits, Secret Codes, Tech Quiz.
'use strict';

Arena.start({
  prefix: 'nati',
  kid: { icon: '⚽', name: 'Nati' },
  app: { icon: '💻', title: 'Tech Lab' },
  logo: 'Tech <span>Lab</span>',
  groups: ['Coding', 'How Computers Think', 'Tech Smarts'],
  badges: [[5, '🥉', 'Rookie'], [15, '🥈', 'First Team'], [30, '🥇', 'Captain'], [60, '🏆', 'Champion'], [100, '👑', 'Legend']],
  intro: 'For grown-ups: Code the Striker teaches sequences, planning and loops (×2, ×3 repeat blocks). Binary Bits shows how computers store numbers. '
    + 'Secret Codes is a Caesar cipher, the first step towards real cryptography. Stars are shared with Football Club.',
  games(h) {
    const { el, sfx, award, store, rand, shuffle, pick, quizRound } = h;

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

    return [
      { id: 'code', group: 'Coding', icon: '🤖', title: 'Code the Striker', skill: 'Coding · loops', color: '#b8f0c8', blurb: 'Program your striker to dribble past defenders and score', wide: true,
        start: (v) => Coder.mount(v, { theme: 'striker', levels: Coder.STRIKER_LEVELS, store, sfx, award, prefix: 'striker' }) },
      { id: 'binary', group: 'How Computers Think', icon: '🔢', title: 'Binary Bits', skill: 'Binary numbers', color: '#ffe066', blurb: 'Count like a computer with 0s and 1s', start: startBinary },
      { id: 'cipher', group: 'How Computers Think', icon: '🔐', title: 'Secret Codes', skill: 'Cryptography', color: '#ffc8dd', blurb: 'Crack coded messages like a spy', start: startCipher },
      {
        id: 'quiz', group: 'Tech Smarts', icon: '💡', title: 'Tech Quiz', skill: 'Computers · internet · AI', color: '#bde0fe', blurb: 'How computers, the internet and AI work, and staying safe online',
        start: (v) => quizRound(v, { title: 'Tech Quiz 💡', intro: '10 questions about computers, coding, the internet, AI and online safety. No guessing!', count: 10, label: 'Question', next: () => NatiBank.tech(), starsFor: (f) => (f >= 9 ? 3 : f >= 6 ? 2 : 1), bestKey: 'techquiz-best' }),
      },
    ];
  },
});
