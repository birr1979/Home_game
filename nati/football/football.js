// Football Club (Nati): World Cup, Cup Run, Penalty Shootout, Football Brain, Manager Maths, Keeper Reflex.
'use strict';

Arena.start({
  prefix: 'nati',
  appId: 'football',
  kid: { icon: '⚽', name: 'Nati' },
  app: { icon: '⚽', title: 'Football Club' },
  logo: 'Football <span>Club</span>',
  groups: ['Match Day', 'Football Brain', 'Training'],
  badges: [[5, '🥉', 'Rookie'], [15, '🥈', 'First Team'], [30, '🥇', 'Captain'], [60, '🏆', 'Champion'], [100, '👑', 'Legend']],
  intro: 'For grown-ups: questions follow the no-guessing rule. Maths answers are typed, choices unlock after a moment to read, '
    + 'and two wrong answers swap the question with no first-try star. Keeper Reflex trains quick reactions AND holding back on fake shots.',
  // Daily Challenges (3 a day, shared/arena.js). 'stars' = stars won in that game; 'match' = a full-time score.
  challenges: [
    { id: 'brain3', game: 'brain', icon: '🧠', text: 'Get 3 ⭐ in Football Brain', test: (e) => e.type === 'stars' && e.n >= 3 },
    { id: 'manager3', game: 'manager', icon: '💼', text: 'Get 3 ⭐ in Manager Maths', test: (e) => e.type === 'stars' && e.n >= 3 },
    { id: 'pen-win', game: 'penalty', icon: '🥅', text: 'Win a Penalty Shootout', test: (e) => e.type === 'stars' && e.n >= 2 },
    { id: 'pen-4', game: 'penalty', icon: '🎯', text: 'Win a shootout scoring 4 or more', test: (e) => e.type === 'stars' && e.n >= 3 },
    { id: 'reflex3', game: 'reflex', icon: '🧤', text: 'Get 3 ⭐ in Keeper Reflex', test: (e) => e.type === 'stars' && e.n >= 3 },
    { id: 'cup-semi', game: 'cup', icon: '🏆', text: 'Reach the Cup Run semi-final', test: (e) => e.type === 'stars' && e.n >= 2 },
    { id: 'cup-hat', game: 'cup', icon: '🎩', text: 'Score a hat-trick (3 goals) in a Cup Run match', test: (e) => e.type === 'match' && e.me >= 3 },
    { id: 'cup-clean', game: 'cup', icon: '🧱', text: 'Win a Cup Run match without conceding', test: (e) => e.type === 'match' && e.me > e.them && e.them === 0 },
    { id: 'wc-group', game: 'world', icon: '🌍', text: 'Win all 3 World Cup group matches', test: (e) => e.type === 'wcgroup' && e.wins === 3 },
    { id: 'wc-semi', game: 'world', icon: '🌟', text: 'Reach the World Cup semi-final', test: (e) => e.type === 'stars' && e.n >= 2 },
    { id: 'wc-big', game: 'world', icon: '💥', text: 'Win a World Cup match by 3 goals or more', test: (e) => e.type === 'match' && e.me - e.them >= 3 },
  ],
  games(h) {
    const { el, sfx, award, report, store, rand, shuffle, quizRound } = h;

    /* ---------- Penalty Shootout ---------- */
    function startPenalty(view) {
      const box = el('div', 'game-card pk-card');
      view.append(box);
      let raf = 0, timers = [], asker = null;
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));
      function intro() {
        box.innerHTML = `<h2>Penalty Shootout ⚽</h2>
          <div class="rules"><div><span class="big-icon">🧠</span>Answer a question first. Right first time = <b>slow-motion aim</b>!</div>
          <div><span class="big-icon">🎯</span>Tap once to fix left-right, tap again to fix height.</div>
          <div><span class="big-icon">🧤</span>Then you are the keeper: pick a side before they shoot!</div></div>
          <p class="note">5 penalties each. Sudden death if it's a draw. Best wins: <b>${store.get('pk-wins', 0)}</b></p>
          <button class="go-btn">Start the shootout ▶</button>`;
        box.querySelector('.go-btn').addEventListener('click', play);
      }
      function play() {
        const score = { you: 0, cpu: 0 }, marks = { you: [], cpu: [] };
        let round = 0;
        box.innerHTML = `<div class="pk-board"><span class="pk-team">You <b class="pk-you">0</b></span><span class="pk-marks pk-myou"></span>
          <span class="pk-marks pk-mcpu"></span><span class="pk-team"><b class="pk-cpu">0</b> Rivals</span></div>
          <div class="pk-pitch"><div class="pk-goal"><div class="pk-net"></div><div class="pk-keeper">🧤</div><div class="pk-aim" hidden>🎯</div></div>
          <div class="pk-ball">⚽</div><div class="pk-shooter" hidden>🏃</div></div>
          <p class="sg-msg pk-msg"></p><div class="pk-controls"></div>`;
        const goal = box.querySelector('.pk-goal'), keeper = box.querySelector('.pk-keeper'), aim = box.querySelector('.pk-aim');
        const ball = box.querySelector('.pk-ball'), msg = box.querySelector('.pk-msg'), controls = box.querySelector('.pk-controls'), shooter = box.querySelector('.pk-shooter');
        const showScore = () => {
          box.querySelector('.pk-you').textContent = score.you; box.querySelector('.pk-cpu').textContent = score.cpu;
          box.querySelector('.pk-myou').textContent = marks.you.join(''); box.querySelector('.pk-mcpu').textContent = marks.cpu.join('');
        };
        const resetScene = () => {
          ball.className = 'pk-ball'; ball.style.left = '50%'; ball.style.bottom = '6%'; ball.style.transform = '';
          keeper.style.left = '50%'; keeper.style.top = '62%'; keeper.className = 'pk-keeper'; aim.hidden = true; shooter.hidden = true;
        };
        // Zones: x 0..1 across the goal (0.33 / 0.67 split), y 0..1 from ground to bar
        const zoneOf = (x) => (x < 1 / 3 ? 0 : x < 2 / 3 ? 1 : 2);
        const diveTo = (z, high) => {
          keeper.style.left = `${[16, 50, 84][z]}%`; keeper.style.top = high ? '22%' : '62%';
          keeper.className = `pk-keeper dive${z === 0 ? ' left' : z === 2 ? ' right' : ''}`;
        };
        const shootBall = (x, y) => {
          // x, y relative to the goal box (can be outside: a miss)
          const g = goal.getBoundingClientRect(), p = goal.parentElement.getBoundingClientRect();
          const px = g.left - p.left + x * g.width, py = g.top - p.top + (1 - y) * g.height;
          ball.style.left = `${(px / p.width) * 100}%`; ball.style.bottom = `${100 - (py / p.height) * 100}%`;
          ball.classList.add('fly');
          sfx('kick');
        };

        function yourKick() {
          if (finished()) return;
          round++;
          resetScene();
          msg.textContent = `Penalty ${round}: answer to power up your aim!`;
          controls.innerHTML = '<div class="pk-ask"></div>';
          asker = Ask.mount(controls.querySelector('.pk-ask'), {
            sfx,
            next: () => (Math.random() < 0.5 ? NatiBank.maths() : NatiBank.football()),
            onRight({ firstTry }) { asker.destroy(); asker = null; aimPhase(firstTry ? 0.45 : 1); },
          });
        }
        function aimPhase(speed) {
          controls.innerHTML = '<button class="go-btn pk-tap">🎯 Tap to aim</button>';
          msg.textContent = speed < 1 ? '🧠 Focus bonus: slow-motion aim! Tap to fix left-right.' : 'Tap to fix left-right.';
          aim.hidden = false;
          let phase = 'x', x = 0.5, y = 0.5, tY = 0;
          const t0 = performance.now();
          const tick = (now) => {
            const t = (now - t0) / 1000 * speed;
            if (phase === 'x') x = 0.5 + 0.62 * Math.sin(t * 2.6);
            else if (phase === 'y') y = 0.5 + 0.62 * Math.sin((t - tY) * 2.9);
            aim.style.left = `${x * 100}%`; aim.style.top = `${(1 - y) * 100}%`;
            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
          controls.querySelector('.pk-tap').addEventListener('click', function tap() {
            if (phase === 'x') { phase = 'y'; tY = (performance.now() - t0) / 1000 * speed; msg.textContent = 'Now tap to fix the height!'; sfx('pick'); return; }
            cancelAnimationFrame(raf); phase = 'done';
            this.disabled = true;
            take(x, y);
          });
        }
        function take(x, y) {
          const onTarget = x > 0.03 && x < 0.97 && y > 0.04 && y < 0.96;
          // The keeper guesses, but reads the shot sometimes. Corners (near posts / bar) are hardest to save.
          const z = zoneOf(x), high = y > 0.55;
          const read = Math.random() < 0.34;
          const kz = read ? z : rand(0, 2), kHigh = read ? high : Math.random() < 0.4;
          const corner = (x < 0.14 || x > 0.86) && (y > 0.7 || y < 0.25);
          const saved = onTarget && kz === z && (kHigh === high || z === 1) && !(corner && Math.random() < 0.6);
          later(() => diveTo(kz, kHigh), 120);
          shootBall(x, y);
          later(() => {
            let r;
            if (!onTarget) { r = y >= 0.96 ? 'Over the bar! 😬' : 'Wide! So close!'; marks.you.push('❌'); sfx('wrong'); } else if (saved) { r = 'Saved by the keeper! 🧤'; marks.you.push('❌'); sfx('save'); } else { r = 'GOAL! ⚽🎉'; score.you++; marks.you.push('⚽'); sfx('crowd'); ball.classList.add('in'); }
            msg.textContent = r; showScore();
            controls.innerHTML = '';
            later(theirKick, 1500);
          }, 650);
        }
        function theirKick() {
          if (finished()) return;
          resetScene();
          shooter.hidden = false;
          msg.textContent = 'You are in goal! Pick a side before they shoot!';
          let pickZ = 1, chosen = false;
          controls.innerHTML = `<div class="pk-dives"><button data-z="0">⬅️ Left</button><button data-z="1">⬆️ Middle</button><button data-z="2">Right ➡️</button></div>`;
          controls.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
            if (chosen) return; chosen = true; pickZ = +b.dataset.z; b.classList.add('on'); sfx('pick');
          }));
          const runUp = 1300 + rand(0, 500);
          shooter.classList.remove('run'); void shooter.offsetWidth; shooter.classList.add('run');
          later(() => {
            controls.querySelectorAll('button').forEach((b) => { b.disabled = true; });
            const sz = rand(0, 2), wide = Math.random() < 0.1;
            const x = wide ? (Math.random() < 0.5 ? -0.08 : 1.08) : [0.17, 0.5, 0.83][sz] + (Math.random() - 0.5) * 0.12;
            const y = 0.2 + Math.random() * 0.6;
            diveTo(pickZ, y > 0.55);
            shootBall(x, y);
            later(() => {
              let r;
              if (wide) { r = 'They missed! 😅'; marks.cpu.push('❌'); sfx('save'); } else if (pickZ === sz) { r = chosen ? 'WHAT A SAVE! 🧤🔥' : 'Saved, standing tall! 🧤'; marks.cpu.push('❌'); sfx('save'); } else { r = chosen ? 'They scored. Wrong way!' : 'Too late! Pick a side faster.'; score.cpu++; marks.cpu.push('⚽'); sfx('wrong'); ball.classList.add('in'); }
              msg.textContent = r; showScore();
              later(() => (finished() ? end() : yourKick()), 1500);
            }, 650);
          }, runUp);
        }
        function finished() {
          const ky = marks.you.length, kc = marks.cpu.length;
          if (ky <= 5 && kc <= 5) {
            if (score.you > score.cpu + (5 - kc)) return true; // they can't catch up
            if (score.cpu > score.you + (5 - ky)) return true;
            return ky === 5 && kc === 5 && score.you !== score.cpu;
          }
          return ky === kc && score.you !== score.cpu; // sudden death
        }
        function end() {
          cancelAnimationFrame(raf);
          const won = score.you > score.cpu;
          const got = won ? (score.you >= 4 ? 3 : 2) : 1;
          if (won) store.set('pk-wins', store.get('pk-wins', 0) + 1);
          award(got, won ? 'Shootout won!' : 'Shootout');
          sfx(won ? 'win' : 'whistle');
          controls.innerHTML = `<p class="result">${won ? '🏆 You win the shootout' : '😤 They win this time'} ${score.you}–${score.cpu}</p><button class="go-btn">Rematch ↻</button>`;
          msg.textContent = won ? 'Champions! 🎉' : 'Practice makes penalties perfect!';
          controls.querySelector('.go-btn').addEventListener('click', play);
        }
        showScore();
        yourKick();
      }
      intro();
      return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); if (asker) asker.destroy(); };
    }

    /* ---------- Keeper Reflex (react fast, but don't dive for fakes) ---------- */
    function startReflex(view) {
      const box = el('div', 'game-card');
      view.append(box);
      let timers = [];
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));
      function intro() {
        box.innerHTML = `<h2>Keeper Reflex 🧤</h2>
          <div class="rules"><div><span class="big-icon">⚽</span>A shot appears: tap that side fast!</div><div><span class="big-icon">🔴</span>Red ball = fake shot. Stay still!</div></div>
          <p class="note">30 shots. It gets faster when you're good. Best: <b>${store.get('reflex-best', 0)}</b></p><button class="go-btn">Start ▶</button>`;
        box.querySelector('.go-btn').addEventListener('click', play);
      }
      function play() {
        const N = 30;
        let n = 0, saves = 0, holds = 0, misses = 0, dives = 0, speed = 1000, cur = null, answered = true;
        box.innerHTML = `<div class="sg-top"><span class="rx-n"></span><span class="rx-s"></span></div>
          <div class="rx-goal">${[0, 1, 2].map((z) => `<button class="rx-zone" data-z="${z}"><span class="rx-ball"></span></button>`).join('')}</div><p class="sg-msg rx-msg">Get ready…</p>`;
        const zones = [...box.querySelectorAll('.rx-zone')], msg = box.querySelector('.rx-msg');
        const score = () => { box.querySelector('.rx-s').textContent = `🧤 ${saves}  🔴 ${holds}`; };
        zones.forEach((zb) => zb.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (answered || !cur) return;
          answered = true;
          const z = +zb.dataset.z;
          if (cur.fake) { dives++; sfx('wrong'); zb.classList.add('oops'); msg.textContent = 'That was a fake! Stay still for red.'; speed = Math.min(1100, speed + 60); } else if (z === cur.z) { saves++; sfx('save'); zb.classList.add('good'); msg.textContent = 'Saved!'; speed = Math.max(520, speed - 25); } else { misses++; sfx('wrong'); zb.classList.add('oops'); msg.textContent = 'Wrong side!'; }
          score();
        }));
        function next() {
          if (cur && !answered) { if (cur.fake) { holds++; sfx('gem'); msg.textContent = 'Great - you didn\'t fall for it! 🧊'; } else { misses++; msg.textContent = 'Too slow!'; } }
          score();
          zones.forEach((zb) => { zb.className = 'rx-zone'; zb.querySelector('.rx-ball').textContent = ''; });
          cur = null;
          if (n >= N) return done();
          n++;
          box.querySelector('.rx-n').textContent = `Shot ${n} / ${N}`;
          later(() => {
            cur = { z: rand(0, 2), fake: Math.random() < 0.25 };
            answered = false;
            const zb = zones[cur.z];
            zb.querySelector('.rx-ball').textContent = cur.fake ? '🔴' : '⚽';
            zb.classList.add('shot');
            later(next, speed);
          }, 300 + rand(0, 600));
        }
        function done() {
          const total = saves + holds, acc = total / N;
          const got = acc >= 0.9 ? 3 : acc >= 0.75 ? 2 : 1;
          award(got, 'Keeper Reflex');
          sfx('win');
          if (total > store.get('reflex-best', 0)) store.set('reflex-best', total);
          box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2><p class="result">Saves: <b>${saves}</b> · Fakes ignored: <b>${holds}</b> · Missed: <b>${misses + dives}</b></p>
            <p class="note">${dives ? 'Great keepers wait for the real shot. Stay calm on the red ones!' : 'Not fooled once! Top keeper focus. 🧊'}</p><button class="go-btn">Play again ↻</button>`;
          box.querySelector('.go-btn').addEventListener('click', play);
        }
        score();
        later(next, 800);
      }
      intro();
      return () => timers.forEach(clearTimeout);
    }

    /* ---------- Cup Run: a knockout cup where every chance is a question ---------- */
    const CRESTS = [['🦁', 'Lions'], ['🦅', 'Eagles'], ['⚡', 'Thunder'], ['🚀', 'Rockets'], ['🐺', 'Wolves'], ['🐉', 'Dragons']];
    const RIVALS = ['Harbour City', 'Red Rovers', 'Mountain United', 'Riverside Athletic', 'Northport', 'Sunvale Town', 'Iron Bridge',
      'Coastal Stars', 'Green Valley', 'Old Mill FC', 'Lakeside Wanderers', 'Castle Rock'];
    const ROUNDS = [['Round of 16', 0.12], ['Quarter-final', 0.17], ['Semi-final', 0.22], ['Final', 0.27]];
    // One match. Every chance is a question: right first time = goal, right after a miss = saved,
    // a "No guessing" swap = the rival counter-attacks. A knockout draw goes to sudden-death penalties.
    // m: { stage, me, short, them, p, chances, knockout, later, hold(asker) }   done({ win, draw, sc, line })
    function playMatch(box, m, done) {
      const { stage, me, short, them, p, chances: CHANCES = 6, knockout = true, later, hold } = m;
      const sc = { me: 0, them: 0 };
      let chance = 0;
      box.innerHTML = `<div class="cup-stage">${stage}</div>
        <div class="cup-board"><span>${me}</span><b class="cup-score">0 – 0</b><span>${them}</span></div>
        <div class="cup-min"><i style="width:0%"></i></div>
        <ul class="cup-feed"></ul><div class="cup-ask"></div>`;
      const feed = box.querySelector('.cup-feed'), askBox = box.querySelector('.cup-ask');
      const say = (t, cls = '') => { const li = el('li', cls); li.innerHTML = t; feed.prepend(li); };
      const show = () => {
        box.querySelector('.cup-score').textContent = `${sc.me} – ${sc.them}`;
        box.querySelector('.cup-min i').style.width = `${Math.round((chance / CHANCES) * 100)}%`;
      };
      const mount = (opts) => { const a = Ask.mount(box.querySelector('.cup-q'), { sfx, ...opts }); hold(a); return a; };
      say(`Kick-off! ${me} v ${them}. Answer to take your chances.`);
      sfx('whistle');
      function rivalAttack(push) {
        const minute = Math.round((chance / CHANCES) * 90);
        if (Math.random() < p + push) { sc.them++; sfx('wrong'); say(`${minute}' ${them} score! 😬`, 'bad'); } else if (push) say(`${minute}' Counter-attack… just wide! 😅`);
        show();
      }
      function next() {
        if (chance >= CHANCES) return fullTime();
        chance++;
        askBox.innerHTML = '<p class="cup-chance"></p><div class="cup-q"></div>';
        box.querySelector('.cup-chance').textContent = `Chance ${chance} of ${CHANCES}`;
        const asker = mount({
          next: () => (Math.random() < 0.55 ? NatiBank.football() : NatiBank.maths()),
          onRight({ firstTry, swaps }) {
            asker.destroy(); hold(null);
            const minute = Math.round((chance / CHANCES) * 90);
            if (firstTry) { sc.me++; sfx('crowd'); say(`${minute}' ⚽ GOAL for ${short}!`, 'good'); } else say(`${minute}' Shot… saved by their keeper. 🧤`);
            show();
            askBox.innerHTML = '';
            rivalAttack(swaps ? 0.35 : 0);
            later(next, 1300);
          },
        });
      }
      function fullTime() {
        askBox.innerHTML = '';
        sfx('whistle');
        const line = `Full time: ${sc.me} – ${sc.them}`;
        report('match', { me: sc.me, them: sc.them });
        if (sc.me !== sc.them) return done({ win: sc.me > sc.them, draw: false, sc, line });
        if (!knockout) { say('Full time: a draw. One point each.'); return done({ win: false, draw: true, sc, line }); }
        say('Full time: a draw! Penalties decide it. 🥅');
        later(shootout, 1400);
      }
      function shootout() {
        // Sudden death: you must answer first time to score; they score 70% of the time.
        let k = 0;
        const pens = { me: 0, them: 0 };
        const kick = () => {
          k++;
          askBox.innerHTML = `<p class="cup-chance">Penalty ${k}: right first time to score!</p><div class="cup-q"></div>`;
          const asker = mount({
            next: () => NatiBank.football(),
            onRight({ firstTry }) {
              asker.destroy(); hold(null);
              askBox.innerHTML = '';
              const mine = firstTry, theirs = Math.random() < 0.7;
              pens.me += mine; pens.them += theirs;
              say(`Penalty ${k}: ${mine ? '⚽ you score' : '❌ you miss'} · ${theirs ? '⚽ they score' : '❌ they miss'}`, mine && !theirs ? 'good' : !mine && theirs ? 'bad' : '');
              if (mine !== theirs) later(() => done({ win: mine, draw: false, sc, line: `${sc.me} – ${sc.them}, ${mine ? 'won' : 'lost'} ${Math.max(pens.me, pens.them)}–${Math.min(pens.me, pens.them)} on penalties` }), 1300);
              else later(kick, 1300);
            },
          });
        };
        kick();
      }
      show();
      later(next, 900);
      return { askBox };
    }

    /* ---------- Cup Run: a knockout cup where every chance is a question ---------- */
    function startCup(view) {
      const box = el('div', 'game-card cup-card');
      view.append(box);
      let timers = [], asker = null;
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));
      const hold = (a) => { asker = a; };
      function intro() {
        const won = store.get('cup-trophies', 0);
        box.innerHTML = `<h2>Cup Run 🏆</h2>
          <p class="note">Win 4 knockout matches to lift the cup. Every chance in a match is a question:</p>
          <div class="rules"><div><span class="big-icon">⚽</span>Right first time = <b>GOAL</b></div>
          <div><span class="big-icon">🧤</span>Right after a miss = shot saved</div>
          <div><span class="big-icon">🙅</span>Two wrong = they counter-attack!</div></div>
          <p class="note">Trophy cabinet: ${won ? '🏆'.repeat(Math.min(won, 12)) + (won > 12 ? ` ×${won}` : '') : 'empty so far'}</p>
          <p class="note"><b>Pick your crest:</b></p>
          <div class="cup-crests">${CRESTS.map(([c, n], i) => `<button class="cup-crest" data-i="${i}"><b>${c}</b>${n}</button>`).join('')}</div>`;
        box.querySelectorAll('.cup-crest').forEach((b) => b.addEventListener('click', () => { store.set('cup-crest', +b.dataset.i); run(CRESTS[+b.dataset.i]); }));
      }
      function run(crest) {
        const rivals = shuffle(RIVALS).slice(0, 4);
        let r = 0;
        const me = `${crest[0]} ${crest[1]}`;
        function match() {
          const [stage, p] = ROUNDS[r];
          const { askBox } = playMatch(box, { stage, me, short: crest[1], them: rivals[r], p, later, hold }, ({ win, line }) => {
            const last = r === ROUNDS.length - 1;
            if (win && !last) {
              sfx('win');
              askBox.innerHTML = `<p class="result">✅ Through to the ${ROUNDS[r + 1][0]}!</p><p class="note">${line}</p><button class="go-btn">Next match ▶</button>`;
              askBox.querySelector('.go-btn').addEventListener('click', () => { r++; match(); });
              return;
            }
            const got = win ? 3 : r >= 2 ? 2 : 1;
            if (win) store.set('cup-trophies', store.get('cup-trophies', 0) + 1);
            award(got, win ? 'Cup winners!' : `Cup Run: ${stage}`);
            sfx(win ? 'win' : 'whistle');
            askBox.innerHTML = win
              ? `<p class="result cup-win">🏆 CHAMPIONS! ${me} win the cup!</p><p class="note">${line}</p><button class="go-btn">New cup run ↻</button>`
              : `<p class="result">Knocked out in the ${stage}.</p><p class="note">${line}. Champions learn from every match!</p><button class="go-btn">Try again ↻</button>`;
            askBox.querySelector('.go-btn').addEventListener('click', intro);
          });
        }
        match();
      }
      intro();
      return () => { timers.forEach(clearTimeout); if (asker) asker.destroy(); };
    }

    /* ---------- World Cup: a group of 4, then quarter-final, semi-final and final ---------- */
    // [flag, name, strength 1–3]. Strength makes the rival a little more dangerous.
    const NATIONS = [
      ['🇧🇷', 'Brazil', 3], ['🇦🇷', 'Argentina', 3], ['🇫🇷', 'France', 3], ['🇪🇸', 'Spain', 3], ['🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'England', 3], ['🇩🇪', 'Germany', 3],
      ['🇵🇹', 'Portugal', 3], ['🇳🇱', 'Netherlands', 2], ['🇮🇹', 'Italy', 2], ['🇧🇪', 'Belgium', 2], ['🇭🇷', 'Croatia', 2], ['🇲🇦', 'Morocco', 2],
      ['🇺🇸', 'USA', 2], ['🇲🇽', 'Mexico', 2], ['🇯🇵', 'Japan', 2], ['🇸🇳', 'Senegal', 2], ['🇰🇷', 'South Korea', 1], ['🇳🇬', 'Nigeria', 1],
      ['🇪🇹', 'Ethiopia', 1], ['🇨🇦', 'Canada', 1],
    ];
    const KO = [['Quarter-final', 0.16], ['Semi-final', 0.2], ['Final', 0.24]];
    function startWorld(view) {
      const box = el('div', 'game-card cup-card wc-card');
      view.append(box);
      let timers = [], asker = null;
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));
      const hold = (a) => { asker = a; };
      const name = (t) => `${t[0]} ${t[1]}`;
      function intro() {
        const titles = store.get('wc-titles', 0);
        box.innerHTML = `<h2>World Cup 🌍</h2>
          <p class="note">Play 3 group matches. The top 2 of the group go through to the quarter-final, semi-final and FINAL.
          Every chance is a question: right first time = <b>GOAL</b>. Two wrong = counter-attack!</p>
          <p class="note">World titles: ${titles ? '🌍🏆'.repeat(Math.min(titles, 8)) + (titles > 8 ? ` ×${titles}` : '') : 'none yet'}</p>
          <p class="note"><b>Pick your country:</b></p>
          <div class="wc-nations">${NATIONS.map((t, i) => `<button class="wc-nation" data-i="${i}"><b>${t[0]}</b>${t[1]}</button>`).join('')}</div>`;
        box.querySelectorAll('.wc-nation').forEach((b) => b.addEventListener('click', () => { store.set('wc-team', +b.dataset.i); run(NATIONS[+b.dataset.i]); }));
      }
      function run(mine) {
        const others = shuffle(NATIONS.filter((t) => t !== mine));
        const group = [mine, ...others.slice(0, 3)];
        const pool = others.slice(3);
        const row = new Map(group.map((t) => [t, { t, pl: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }]));
        const rec = (a, b, ga, gb) => {
          const A = row.get(a), B = row.get(b);
          A.pl++; B.pl++; A.gf += ga; A.ga += gb; B.gf += gb; B.ga += ga;
          if (ga > gb) { A.w++; B.l++; A.pts += 3; } else if (ga < gb) { B.w++; A.l++; B.pts += 3; } else { A.d++; B.d++; A.pts++; B.pts++; }
        };
        const goals = (str) => { let g = 0; for (let i = 0; i < 4; i++) if (Math.random() < 0.15 + str * 0.07) g++; return g; };
        const sorted = () => [...row.values()].sort((x, y) => y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf || (x.t === mine ? -1 : y.t === mine ? 1 : 0));
        const table = () => `<table class="wc-table"><tr><th></th><th>Team</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr>${sorted().map((r, i) => `<tr class="${r.t === mine ? 'me' : ''}${i < 2 ? ' up' : ''}"><td>${i + 1}</td><td>${name(r.t)}</td><td>${r.pl}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gf - r.ga > 0 ? '+' : ''}${r.gf - r.ga}</td><td><b>${r.pts}</b></td></tr>`).join('')}</table>`;
        // Fixtures: you play group[1], [2], [3]; the other two play each other on the same day.
        const pairs = [[2, 3], [1, 3], [1, 2]];
        let g = 0;
        function groupMatch() {
          const them = group[g + 1];
          playMatch(box, { stage: `Group match ${g + 1} of 3`, me: name(mine), short: mine[1], them: name(them), p: 0.08 + them[2] * 0.04, chances: 4, knockout: false, later, hold },
            ({ sc, line }) => {
              rec(mine, them, sc.me, sc.them);
              const [x, y] = pairs[g], ox = group[x], oy = group[y], gx = goals(ox[2]), gy = goals(oy[2]);
              rec(ox, oy, gx, gy);
              g++;
              sfx(sc.me > sc.them ? 'win' : 'whistle');
              box.innerHTML = `<div class="cup-stage">Group table</div><p class="result">${sc.me > sc.them ? '✅ Win! +3 points' : sc.me === sc.them ? '🤝 Draw: +1 point' : '❌ Lost this one'}</p>
                <p class="note">${line}. Also today: ${name(ox)} ${gx} – ${gy} ${name(oy)}</p>${table()}<div class="wc-act"></div>`;
              const act = box.querySelector('.wc-act');
              if (g < 3) {
                act.innerHTML = `<button class="go-btn">Next: v ${name(group[g + 1])} ▶</button>`;
                act.querySelector('.go-btn').addEventListener('click', groupMatch);
                return;
              }
              const pos = sorted().findIndex((r) => r.t === mine);
              report('wcgroup', { wins: row.get(mine).w, pos });
              if (pos < 2) {
                act.innerHTML = `<p class="result">🎉 ${pos === 0 ? 'Group winners' : 'Second place'}! Through to the knockouts!</p><button class="go-btn">Quarter-final ▶</button>`;
                act.querySelector('.go-btn').addEventListener('click', () => knockout(0));
              } else finish(1, `Out in the group stage (${pos + 1}${pos === 2 ? 'rd' : 'th'} place). The best teams bounce back!`, act);
            });
        }
        function knockout(r) {
          const [stage, base] = KO[r], them = pool[r];
          const { askBox } = playMatch(box, { stage, me: name(mine), short: mine[1], them: name(them), p: base + them[2] * 0.02, chances: 5, later, hold }, ({ win, line }) => {
            if (win && r < KO.length - 1) {
              sfx('win');
              askBox.innerHTML = `<p class="result">✅ Through to the ${KO[r + 1][0]}!</p><p class="note">${line}</p><button class="go-btn">${KO[r + 1][0]} ▶</button>`;
              askBox.querySelector('.go-btn').addEventListener('click', () => knockout(r + 1));
              return;
            }
            if (win) {
              store.set('wc-titles', store.get('wc-titles', 0) + 1);
              return finish(3, `<span class="cup-win">🌍🏆 WORLD CHAMPIONS! ${name(mine)} win the World Cup!</span>`, askBox, line);
            }
            finish(r >= 1 ? 2 : 1, `Knocked out in the ${stage}.`, askBox, line);
          });
        }
        function finish(got, msg, where, line = '') {
          award(got, got === 3 ? 'World Champions!' : 'World Cup');
          sfx(got === 3 ? 'win' : 'whistle');
          where.innerHTML = `<p class="result">${msg}</p>${line ? `<p class="note">${line}</p>` : ''}<p class="note">${'⭐'.repeat(got)}</p><button class="go-btn">New World Cup ↻</button>`;
          where.querySelector('.go-btn').addEventListener('click', intro);
        }
        groupMatch();
      }
      intro();
      window.__wc = { NATIONS };
      return () => { timers.forEach(clearTimeout); if (asker) asker.destroy(); };
    }

    return [
      { id: 'world', group: 'Match Day', icon: '🌍', title: 'World Cup', skill: 'Groups + knockouts', color: '#bde0fe', blurb: 'Pick a country, win your group, then lift the World Cup!', start: startWorld, wide: true },
      { id: 'cup', group: 'Match Day', icon: '🏆', title: 'Cup Run', skill: 'Knockout cup', color: '#ffd6a5', blurb: 'Win 4 knockout matches. Every chance is a question!', start: startCup, wide: true },
      { id: 'penalty', group: 'Match Day', icon: '🥅', title: 'Penalty Shootout', skill: 'Think, aim, save', color: '#ffe066', blurb: 'Answer to power up, aim your shot, then save theirs', start: startPenalty, wide: true },
      {
        id: 'brain', group: 'Football Brain', icon: '🧠', title: 'Football Brain', skill: 'Rules · World Cup · players', color: '#b8f0c8',
        blurb: '10 questions about the game you love', start: (v) => quizRound(v, {
          title: 'Football Brain 🧠', intro: '10 questions: rules, World Cups, players, clubs and FC positions. No guessing: two wrong answers and the question changes!',
          count: 10, label: 'Question', go: 'Kick off ▶', next: () => NatiBank.football(), starsFor: (f) => (f >= 9 ? 3 : f >= 6 ? 2 : 1), bestKey: 'brain-best',
        }),
      },
      {
        id: 'manager', group: 'Football Brain', icon: '💼', title: 'Manager Maths', skill: 'Maths', color: '#ffd6a5',
        blurb: 'Budgets, tickets, points and stats. Type your answers!', start: (v) => quizRound(v, {
          title: 'Manager Maths 💼', intro: 'You are the manager! Work out budgets, tickets, points and stats. Type the answer on the number pad.',
          count: 8, label: 'Task', go: 'Kick off ▶', next: () => NatiBank.maths(), starsFor: (f) => (f >= 7 ? 3 : f >= 5 ? 2 : 1), bestKey: 'manager-best',
        }),
      },
      { id: 'reflex', group: 'Training', icon: '🧤', title: 'Keeper Reflex', skill: 'Speed + self-control', color: '#9ad9ff', blurb: 'Save the real shots, ignore the fakes', start: startReflex },
    ];
  },
});
