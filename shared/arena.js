// Arena: a small app frame for a kid's game collection (used by Nati's Football Club and Tech Lab).
// Gives each game: storage, sounds, speech, stars + badges, a toast, hash routes and breadcrumbs.
// Arena.start({ prefix, kid: {icon, name}, app: {icon, title}, logo, intro, groups, badges, games(h) })
//   games(h) returns [{ id, group, icon, title, skill, color, blurb, start(view) → cleanup?, wide? }]
'use strict';

const Arena = (() => {
  function start(cfg) {
    const $ = (s) => document.querySelector(s);
    const P = cfg.prefix;
    const store = {
      get(k, d) { try { const v = localStorage.getItem(`${P}-${k}`); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
      set(k, v) { try { localStorage.setItem(`${P}-${k}`, JSON.stringify(v)); } catch (_) {} },
    };
    const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const pick = (a) => a[rand(0, a.length - 1)];
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

    // Sound
    let ctx = null, muted = store.get('muted', false);
    function audio() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {}
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      return ctx;
    }
    function tone(freq, dur = 0.18, vol = 0.1, delay = 0, type = 'sine', slide) {
      const a = audio();
      if (!a || muted) return;
      const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
    }
    const SFX = {
      pick: () => tone(880, 0.08, 0.07), tick: () => tone(1000, 0.04, 0.04), bump: () => tone(160, 0.08, 0.08, 0, 'square'),
      right: () => [784, 988, 1175].forEach((f, i) => tone(f, 0.18, 0.09, i * 0.09)),
      wrong: () => tone(220, 0.25, 0.08, 0, 'triangle', 180),
      win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.25, 0.09, i * 0.11)),
      kick: () => tone(140, 0.12, 0.14, 0, 'triangle', 60),
      whistle: () => { tone(2600, 0.12, 0.06, 0, 'square', 2400); tone(2600, 0.35, 0.06, 0.16, 'square', 2300); },
      crowd: () => { for (let i = 0; i < 8; i++) tone(300 + Math.random() * 500, 0.5, 0.025, i * 0.05, 'sawtooth', 200 + Math.random() * 300); },
      save: () => tone(500, 0.2, 0.1, 0, 'square', 200),
      gem: () => { tone(1318, 0.1, 0.07); tone(1760, 0.16, 0.07, 0.07); },
    };
    const sfx = (n) => SFX[n] && SFX[n]();
    addEventListener('pointerdown', audio, { capture: true });
    function speak(text) {
      if (muted || !('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.rate = 0.95; speechSynthesis.speak(u);
    }

    // Stars and badges
    const BADGES = cfg.badges;
    const stars = () => store.get('stars', 0);
    const dayStr = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
    const starsToday = () => { const d = store.get('today', {}); return d.date === dayStr() ? d.n : 0; };
    let toastTimer = 0;
    function toast(text, ms = 2200) {
      const t = $('#toast');
      t.textContent = text; t.hidden = false;
      t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
      clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, ms);
    }
    function award(n, why) {
      if (n <= 0) return;
      const before = stars();
      store.set('stars', before + n);
      store.set('today', { date: dayStr(), n: starsToday() + n });
      $('#stars').textContent = `⭐ ${stars()}`;
      toast(`+${n} ⭐  ${why}`);
      const badge = BADGES.find(([need]) => before < need && stars() >= need);
      if (badge) setTimeout(() => { toast(`${badge[1]} New badge: ${badge[2]}!`, 3500); sfx('win'); }, 1400);
    }

    // A round of questions with the no-guessing rules (shared/ask.js). Stars depend on first-try answers.
    function quizRound(view, { title, intro, count, next, label, starsFor, bestKey, go = 'Start ▶' }) {
      const box = el('div', 'game-card');
      view.append(box);
      let asker = null;
      function start() {
        box.innerHTML = `<h2>${title}</h2><p class="note">${intro}</p>
          <p class="note">Best: <b>${store.get(bestKey, 0)}</b> / ${count} first try</p><button class="go-btn">${go}</button>`;
        box.querySelector('.go-btn').addEventListener('click', play);
      }
      function play() {
        let k = 0, first = 0;
        function one() {
          if (k >= count) return done();
          k++;
          box.innerHTML = `<div class="sg-top"><span>${label} ${k} / ${count}</span><span>✅ ${first}</span></div><div class="fc-topic"></div><div class="fc-ask"></div>`;
          asker = Ask.mount(box.querySelector('.fc-ask'), {
            sfx,
            next: () => { const q = next(); box.querySelector('.fc-topic').textContent = q.topic ? `📂 ${q.topic}` : ''; return q; },
            onRight({ firstTry }) { asker.destroy(); asker = null; if (firstTry) first++; one(); },
          });
        }
        function done() {
          const got = starsFor(first);
          award(got, title.replace(/ [^\w\s]+$/u, ''));
          sfx('win');
          if (first > store.get(bestKey, 0)) store.set(bestKey, first);
          box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2><p class="result"><b>${first}</b> of ${count} right first time.</p>
            <p class="note">${first === count ? 'Perfect! World class! 🏆' : 'Read every question to the end before you answer. That is how champions think!'}</p>
            <button class="go-btn">Play again ↻</button>`;
          box.querySelector('.go-btn').addEventListener('click', play);
        }
        one();
      }
      start();
      return () => { if (asker) asker.destroy(); };
    }

    const h = { el, store, sfx, tone, speak, award, toast, rand, shuffle, pick, quizRound };
    const GAMES = cfg.games(h);

    function buildMenu(view) {
      const head = el('div', 'quest-head');
      head.innerHTML = `<h1 class="logo">${cfg.logo}</h1>`;
      const n = stars(), next = BADGES.find(([need]) => n < need), have = BADGES.filter(([need]) => n >= need);
      const status = el('div', 'quest-status');
      status.innerHTML = `<div class="badges">${have.map(([, b, name]) => `<span title="${name}">${b}</span>`).join('') || '<span class="none">No badges yet</span>'}</div>`
        + `<div class="next">${next ? `${next[0] - n} more ⭐ for ${next[1]} ${next[2]}` : 'Every badge won! 👑'}</div>`
        + `<div class="bar"><i style="width:${next ? Math.round((n / next[0]) * 100) : 100}%"></i></div>`
        + `<div class="today">Today: ⭐ ${starsToday()}</div>`;
      head.append(status);
      view.append(head);
      for (const group of cfg.groups) {
        view.append(el('h2', 'group-title', group));
        const grid = el('div', 'quest-grid');
        for (const g of GAMES.filter((x) => x.group === group)) {
          const a = el('a', `quest-tile${g.wide ? ' wide' : ''}`);
          a.href = `#${g.id}`; a.dataset.game = g.id; a.style.setProperty('--c', g.color);
          a.append(el('span', 'qt-icon', g.icon), el('span', 'qt-title', g.title), el('span', 'qt-skill', g.skill), el('span', 'qt-blurb', g.blurb));
          a.firstChild.setAttribute('aria-hidden', 'true');
          grid.append(a);
        }
        view.append(grid);
      }
      if (cfg.intro) view.append(el('p', 'grown-ups', cfg.intro));
    }

    const crumbs = $('#crumbs'), view = $('#view');
    let cleanup = null;
    function route() {
      if (cleanup) { cleanup(); cleanup = null; }
      const game = GAMES.find((g) => `#${g.id}` === location.hash);
      const trail = [{ icon: '🏠', label: 'Home', href: '../../' }, { icon: cfg.kid.icon, label: cfg.kid.name, href: '../' }, { icon: cfg.app.icon, label: cfg.app.title, href: '#' }];
      if (game) trail.push({ icon: game.icon, label: game.title });
      renderCrumbs(crumbs, trail);
      view.replaceChildren();
      view.className = game ? 'game-view' : '';
      document.title = game ? `${game.title} · ${cfg.app.title}` : cfg.app.title;
      if (game) cleanup = game.start(view) || null;
      else buildMenu(view);
      scrollTo(0, 0);
    }
    addEventListener('hashchange', route);
    const muteBtn = $('#mute');
    const showMute = () => { muteBtn.textContent = muted ? '🔇' : '🔊'; muteBtn.setAttribute('aria-pressed', String(muted)); };
    muteBtn.addEventListener('click', () => { muted = !muted; store.set('muted', muted); showMute(); });
    showMute();
    $('#stars').textContent = `⭐ ${stars()}`;
    route();
    window.__arena = { award, stars, GAMES, store };
    registerServiceWorker('../../sw.js', '../../');
  }
  return { start };
})();
