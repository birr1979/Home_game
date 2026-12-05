// Shared by every page: the kids and their apps (Home and kid pages) and the breadcrumb bar.
// Layout: <kid>/index.html lists that kid's apps; each app lives in <kid>/<app>/ with its own index.html.
// To add an app: make the folder, add it to the kid's apps below, and add its files to sw.js.
'use strict';

// Players: every kid (and a grown-up for testing) keeps their OWN progress on this device: stars, unlocked
// levels, time used today. No login: pick who is playing on the Home page (an optional 4-digit PIN stops
// swapping). It works by giving every saved key a player prefix ('p:maki:quest-stars'); keys that start with
// 'hg-' (the player list, PINs, grown-up settings, Music songs) are shared by everyone.
const PLAYERS = [
  { id: 'amen', name: 'Amen', icon: '👶' }, { id: 'maki', name: 'Maki', icon: '🌟' },
  { id: 'nati', name: 'Nati', icon: '⚽' }, { id: 'grownup', name: 'Grown-up', icon: '🔑' },
];
const Players = (() => {
  const P = Storage.prototype, raw = { get: P.getItem, set: P.setItem, remove: P.removeItem };
  const ls = (() => { try { return window.localStorage; } catch (_) { return null; } })();
  const rget = (k) => { try { return raw.get.call(ls, k); } catch (_) { return null; } };
  const rset = (k, v) => { try { raw.set.call(ls, k, v); } catch (_) {} };
  const rdel = (k) => { try { raw.remove.call(ls, k); } catch (_) {} };
  const valid = (id) => PLAYERS.some((p) => p.id === id);
  let active = valid(rget('hg-player')) ? rget('hg-player') : null;
  const scoped = (k) => (String(k).startsWith('hg-') || !active ? k : `p:${active}:${k}`);
  P.getItem = function (k) { return this === ls ? raw.get.call(this, scoped(k)) : raw.get.call(this, k); };
  P.setItem = function (k, v) { return this === ls ? raw.set.call(this, scoped(k), v) : raw.set.call(this, k, v); };
  P.removeItem = function (k) { return this === ls ? raw.remove.call(this, scoped(k)) : raw.remove.call(this, k); };

  // Progress saved before players existed (kids and grown-up testing mixed together) goes to the Grown-up,
  // so the kids start clean and nothing a grown-up unlocked while testing carries over to them.
  if (ls && !rget('hg-migrated')) {
    const old = [];
    for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k && !k.startsWith('hg-') && !k.startsWith('p:')) old.push(k); }
    for (const k of old) { rset(`p:grownup:${k}`, rget(k)); rdel(k); }
    rset('hg-migrated', '1');
  }

  const pinHash = (pin) => [...`hg${pin}`].reduce((h, c) => (h * 33 + c.charCodeAt(0)) >>> 0, 5381).toString(36);
  const pins = () => { try { return JSON.parse(rget('hg-pins')) || {}; } catch (_) { return {}; } };
  const hasPin = (id) => !!pins()[id];
  function setPin(id, pin) { const p = pins(); if (pin) p[id] = pinHash(pin); else delete p[id]; rset('hg-pins', JSON.stringify(p)); }
  const pinOk = (id, pin) => pins()[id] === pinHash(pin);

  // A 4-digit PIN pad. Resolves with the PIN, or null if closed.
  function askPin(title) {
    return new Promise((resolve) => {
      const o = document.createElement('div');
      o.className = 'hg-pin';
      o.innerHTML = `<div><p class="hg-pin-title"></p><div class="hg-pin-dots"><i></i><i></i><i></i><i></i></div>
        <div class="hg-pin-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-k="${n}">${n}</button>`).join('')}
        <button data-k="x" aria-label="Close">✕</button><button data-k="0">0</button><button data-k="b" aria-label="Delete">⌫</button></div></div>`;
      o.querySelector('.hg-pin-title').textContent = title;
      let v = '';
      const dots = () => o.querySelectorAll('.hg-pin-dots i').forEach((d, i) => d.classList.toggle('on', i < v.length));
      o.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
        const k = b.dataset.k;
        if (k === 'x') { o.remove(); resolve(null); return; }
        if (k === 'b') v = v.slice(0, -1); else if (v.length < 4) v += k;
        dots();
        if (v.length === 4) setTimeout(() => { o.remove(); resolve(v); }, 150);
      }));
      document.body.append(o);
    });
  }
  function shake(text) {
    const t = document.createElement('div');
    t.className = 'hg-pin-msg'; t.textContent = text;
    document.body.append(t); setTimeout(() => t.remove(), 2200);
  }
  // Switch to a player, asking for their PIN if they have one. The Grown-up must make a PIN the first time.
  async function choose(id) {
    if (!valid(id)) return false;
    if (id === active) return true;
    if (id === 'grownup' && !hasPin('grownup')) {
      const a = await askPin('Grown-up: make a 4-digit PIN');
      if (!a) return false;
      const b = await askPin('Type the same PIN again');
      if (a !== b) { shake('The PINs were different. Try again.'); return false; }
      setPin('grownup', a);
    } else if (hasPin(id)) {
      const pin = await askPin(`${PLAYERS.find((p) => p.id === id).name}: type your PIN`);
      if (pin == null) return false;
      if (!pinOk(id, pin)) { shake('Wrong PIN 🙅'); return false; }
    }
    rset('hg-player', id);
    active = id;
    return true;
  }
  // Wipe one player's progress (grown-up settings).
  function reset(id) {
    const ks = [];
    for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k && k.startsWith(`p:${id}:`)) ks.push(k); }
    ks.forEach(rdel);
  }
  const root = (() => { const s = document.currentScript && document.currentScript.src; return s ? s.replace(/shared\/home\.js.*$/, '') : '/'; })();
  // Every page except Home needs a player: without one, go to Home to pick.
  const isHome = () => { const here = location.pathname.replace(/index\.html$/, ''); try { return here === new URL(root).pathname; } catch (_) { return true; } };
  if (!active && !isHome() && location.protocol !== 'file:') location.replace(`${root}?pick`);
  return {
    active: () => active, info: () => PLAYERS.find((p) => p.id === active) || null, isGrownup: () => active === 'grownup',
    choose, hasPin, setPin, askPin, pinOk, reset, root, list: PLAYERS,
    setting: (k, d) => { const v = rget(`hg-${k}`); return v == null ? d : v; }, setSetting: (k, v) => rset(`hg-${k}`, String(v)),
  };
})();
(() => {
  // Player chooser styles, shared by every page.
  const s = document.createElement('style');
  s.textContent = `.hg-pin{position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:rgba(20,12,40,.8)}
.hg-pin>div{width:min(92vw,330px);padding:22px;border-radius:28px;background:#fff;text-align:center;box-shadow:0 8px 0 rgba(0,0,0,.25)}
.hg-pin-title{margin:0 0 12px;font:900 20px system-ui,sans-serif;color:#2b2140}
.hg-pin-dots{display:flex;gap:14px;justify-content:center;margin-bottom:14px}.hg-pin-dots i{width:18px;height:18px;border-radius:50%;border:3px solid #7a4cc2}.hg-pin-dots i.on{background:#7a4cc2}
.hg-pin-pad{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.hg-pin-pad button{height:62px;border:0;border-radius:18px;background:#f1ecff;color:#2b2140;font:900 26px system-ui,sans-serif;box-shadow:0 4px 0 rgba(0,0,0,.14);cursor:pointer}
.hg-pin-msg{position:fixed;left:50%;top:20px;transform:translateX(-50%);z-index:95;padding:12px 20px;border-radius:999px;background:#e0436b;color:#fff;font:900 18px system-ui,sans-serif}
.crumb.crumb-player{margin-left:14px;background:#fff3b0;color:#4a2b00;border:3px solid #fff}.crumb-player .crumb-label::after{content:' ⇄';opacity:.6}`;
  document.head.append(s);
})();

const KIDS = [
  {
    id: 'amen', name: 'Amen', icon: '👶', color: '#ff8fb8', blurb: 'Baby games and Dash the robot',
    apps: [
      { id: 'baby', title: 'Baby Learn', blurb: 'Animals, colours, numbers, ABC, words and songs', href: 'baby/', icon: '🧸', color: '#ffb3cf' },
      { id: 'dash', title: 'Dash Robot', blurb: 'Dances, songs and sight words with Dash', href: 'dash/', icon: '🤖', color: '#7fd3ff' },
    ],
  },
  {
    id: 'maki', name: 'Maki', icon: '🌟', color: '#ffd166', blurb: 'Adventures, books, music, brain games and Pocket Town',
    apps: [
      { id: 'quest', title: 'Star Quest', blurb: 'Jump, read, think and focus games', href: 'quest/', icon: '⭐', color: '#ffd166' },
      { id: 'town', title: 'Pocket Town', blurb: 'Play pretend: answer to open each room!', href: 'town/', icon: '🏡', color: '#a7e8a0', timeKey: 'maki:town' },
      { id: 'books', title: 'Book Nook', blurb: 'Picture books with big words and read-to-me', href: 'books/', icon: '📚', color: '#ffc8dd' },
      { id: 'music', title: 'Music Fun', blurb: 'Watch a song once, then sing and practise the words', href: 'music/', icon: '🎵', color: '#d9ccff' },
    ],
  },
  {
    id: 'nati', name: 'Nati', icon: '⚽', color: '#7fe0a5', blurb: 'Football, coding, school maths and ¡Español!',
    apps: [
      { id: 'football', title: 'Football Club', blurb: 'World Cup, cup run, penalties and daily challenges', href: 'football/', icon: '⚽', color: '#7fe0a5' },
      { id: 'tech', title: 'Tech Lab', blurb: 'Coding, typing, logic gates, secret codes and daily challenges', href: 'tech/', icon: '💻', color: '#9ad9ff' },
      { id: 'school', title: 'School Fun', blurb: 'Grade 6-8 maths and science, plus ¡Español!', href: 'school/', icon: '🎒', color: '#ffe066' },
    ],
  },
];

// Draws one tile per item into el: {href, id, icon, title, blurb, color}
function renderTiles(el, items, attr) {
  for (const g of items) {
    const a = document.createElement('a');
    a.className = 'tile';
    a.href = g.href;
    a.dataset[attr] = g.id;
    a.style.setProperty('--tile', g.color);
    a.innerHTML = '<span class="tile-art" aria-hidden="true"></span><span class="tile-title"></span><span class="tile-blurb"></span>';
    a.querySelector('.tile-art').textContent = g.icon;
    a.querySelector('.tile-title').textContent = g.title;
    a.querySelector('.tile-blurb').textContent = g.blurb;
    if (g.timeKey && typeof PlayTime !== 'undefined') {
      // PlayTime is defined further down this file; tiles are drawn after it loads.
      PlayTime.css();
      const t = PlayTime.label(g.timeKey);
      if (t) { const s = document.createElement('span'); s.className = 'pt-time'; s.textContent = t; a.querySelector('.tile-blurb').after(s); }
      if (PlayTime.locked(g.timeKey)) a.classList.add('pt-locked');
    }
    el.append(a);
  }
}

// trail: [{ icon, label, href? }, ...]. The last crumb is the current page and is not a link.
function renderCrumbs(el, trail) {
  el.replaceChildren();
  trail.forEach((c, i) => {
    const last = i === trail.length - 1;
    if (i > 0) {
      const sep = document.createElement('span');
      sep.className = 'crumb-sep';
      sep.setAttribute('aria-hidden', 'true');
      sep.textContent = '›';
      el.append(sep);
    }
    const node = document.createElement(last || !c.href ? 'span' : 'a');
    node.className = 'crumb';
    if (!last && c.href) node.href = c.href;
    if (last) node.setAttribute('aria-current', 'page');
    const icon = document.createElement('span');
    icon.className = 'crumb-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = c.icon;
    const label = document.createElement('span');
    label.className = 'crumb-label';
    label.textContent = c.label;
    node.append(icon, label);
    el.append(node);
  });
  const me = Players.info();
  if (me && el.dataset.noPlayer == null) {
    const chip = document.createElement('a');
    chip.className = 'crumb crumb-player';
    chip.href = `${Players.root}?pick`;
    chip.title = 'Who is playing? Tap to switch';
    chip.innerHTML = '<span class="crumb-icon" aria-hidden="true"></span><span class="crumb-label"></span>';
    chip.firstChild.textContent = me.icon;
    chip.lastChild.textContent = me.name;
    el.append(chip);
  }
}

function registerServiceWorker(path, scope) {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  addEventListener('load', () => navigator.serviceWorker.register(path, { scope }).catch(() => {}));
  // When an update takes over, reload once so the new version runs straight away.
  let hadController = !!navigator.serviceWorker.controller, reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloading) { reloading = true; location.reload(); }
    hadController = true;
  });
}

// PlayTime: a daily time limit for each game, so the kids move on instead of replaying one easy game.
// Time counts only while the page is on screen AND someone touched it in the last minute.
// After LIMIT minutes in one day the game locks until tomorrow. Keys look like 'maki:jump' or 'nati:cup'.
// Grown-ups (and tests) can change the limit: localStorage 'playtime-limit' = seconds.
const PlayTime = (() => {
  const LIMIT = 20 * 60, WARN = 5 * 60, STORE = 'playtime';
  const day = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  function load() {
    try { const d = JSON.parse(localStorage.getItem(STORE)); if (d && d.date === day()) return d; } catch (_) {}
    return { date: day(), used: {} };
  }
  const save = (d) => { try { localStorage.setItem(STORE, JSON.stringify(d)); } catch (_) {} };
  const limit = () => {
    const t = Number(localStorage.getItem('playtime-limit'));
    if (t > 0) return t;
    const m = Number(Players.setting('limit-min', 0));
    return m > 0 ? m * 60 : LIMIT;
  };
  const used = (k) => load().used[k] || 0;
  const left = (k) => Math.max(0, limit() - used(k));
  const free = () => Players.isGrownup(); // grown-ups testing are never locked
  const locked = (k) => !free() && left(k) <= 0;
  const mins = (s) => Math.max(1, Math.ceil(s / 60));
  // Short text for a game tile: '' (not played yet), '⏱ 12 min left' or '🔒 Tomorrow'.
  function label(k) {
    if (free()) return '';
    if (locked(k)) return '🔒 Again tomorrow';
    return used(k) >= 60 ? `⏱ ${mins(left(k))} min left today` : '';
  }
  let lastAct = Date.now();
  for (const ev of ['pointerdown', 'keydown', 'touchstart']) addEventListener(ev, () => { lastAct = Date.now(); }, { capture: true, passive: true });

  function style() {
    if (document.getElementById('pt-style')) return;
    const s = document.createElement('style');
    s.id = 'pt-style';
    s.textContent = `.pt-warn{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:60;padding:10px 18px;border-radius:999px;background:#2b2140;color:#ffe066;font:800 17px system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.3)}
.pt-lock{position:fixed;inset:0;z-index:70;display:grid;place-items:center;padding:20px;background:rgba(20,12,40,.78)}
.pt-lock>div{max-width:480px;padding:26px;border-radius:28px;background:#fff;color:#2b2140;text-align:center;font:600 19px/1.45 system-ui,sans-serif;box-shadow:0 8px 0 rgba(0,0,0,.25)}
.pt-lock b.big{display:block;font-size:64px;line-height:1.1}.pt-lock h2{margin:6px 0;font:900 28px system-ui,sans-serif}
.pt-lock button{margin-top:14px;min-height:60px;padding:0 30px;border:0;border-radius:999px;background:#ffd23f;color:#4a2b00;font:900 22px system-ui,sans-serif;box-shadow:0 5px 0 rgba(0,0,0,.2);cursor:pointer}
.pt-locked{filter:grayscale(.85);opacity:.6}.pt-time{display:block;margin-top:4px;font:800 13px system-ui,sans-serif;color:#6b5f8a}`;
    document.head.append(s);
  }
  function warn(text) {
    style();
    const w = document.createElement('div');
    w.className = 'pt-warn'; w.setAttribute('role', 'status'); w.textContent = text;
    document.body.append(w);
    setTimeout(() => w.remove(), 5000);
  }
  // A full-screen "time's up" card. back() runs when the button is tapped.
  function lockScreen(name, back, button = 'Pick another game ▶') {
    style();
    document.querySelectorAll('.pt-lock').forEach((x) => x.remove());
    const o = document.createElement('div');
    o.className = 'pt-lock';
    o.innerHTML = `<div><b class="big">⏰</b><h2>Time for something new!</h2>
      <p>That was <b>${mins(limit())} minutes</b> of <b></b> today. Great playing!</p>
      <p>Your brain grows more when you try different games. ${name} opens again tomorrow. 🌱</p><button></button></div>`;
    o.querySelectorAll('b')[2].textContent = name;
    o.querySelector('button').textContent = button;
    o.querySelector('button').addEventListener('click', () => { o.remove(); back(); });
    document.body.append(o);
    return o;
  }
  // Count time for k while it is played. onLock runs once when time is up. Returns stop().
  function track(k, name, onLock) {
    if (free()) return () => {};
    let warned = left(k) <= WARN;
    const t = setInterval(() => {
      if (document.hidden || Date.now() - lastAct > 60000) return;
      const d = load();
      d.used[k] = (d.used[k] || 0) + 1;
      save(d);
      const l = limit() - d.used[k];
      if (!warned && l <= WARN && l > 0) { warned = true; warn(`⏰ ${mins(l)} minutes left on ${name} today`); }
      if (l <= 0) { clearInterval(t); onLock(); }
    }, 1000);
    return () => clearInterval(t);
  }
  return { track, locked, left, used, limit, label, lockScreen, warn, css: style };
})();
