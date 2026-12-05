// Shared by every page: the kids and their apps (Home and kid pages) and the breadcrumb bar.
// Layout: <kid>/index.html lists that kid's apps; each app lives in <kid>/<app>/ with its own index.html.
// To add an app: make the folder, add it to the kid's apps below, and add its files to sw.js.
'use strict';

const KIDS = [
  {
    id: 'amen', name: 'Amen', icon: '👶', color: '#ff8fb8', blurb: 'Baby games and Dash the robot',
    apps: [
      { id: 'baby', title: 'Baby Learn', blurb: 'Animals, colours, numbers, ABC, words and songs', href: 'baby/', icon: '🧸', color: '#ffb3cf' },
      { id: 'dash', title: 'Dash Robot', blurb: 'Dances, songs and sight words with Dash', href: 'dash/', icon: '🤖', color: '#7fd3ff' },
    ],
  },
  {
    id: 'maki', name: 'Maki', icon: '🌟', color: '#ffd166', blurb: 'Adventures, reading, brain games and Pocket Town',
    apps: [
      { id: 'quest', title: 'Star Quest', blurb: 'Jump, read, think and focus games', href: 'quest/', icon: '⭐', color: '#ffd166' },
      { id: 'town', title: 'Pocket Town', blurb: 'Play pretend: answer to open each room!', href: 'town/', icon: '🏡', color: '#a7e8a0', timeKey: 'maki:town' },
    ],
  },
  {
    id: 'nati', name: 'Nati', icon: '⚽', color: '#7fe0a5', blurb: 'Football, coding and tech challenges',
    apps: [
      { id: 'football', title: 'Football Club', blurb: 'World Cup, cup run, penalties and daily challenges', href: 'football/', icon: '⚽', color: '#7fe0a5' },
      { id: 'tech', title: 'Tech Lab', blurb: 'Coding, typing, logic gates, secret codes and daily challenges', href: 'tech/', icon: '💻', color: '#9ad9ff' },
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
  const limit = () => { const t = Number(localStorage.getItem('playtime-limit')); return t > 0 ? t : LIMIT; };
  const used = (k) => load().used[k] || 0;
  const left = (k) => Math.max(0, limit() - used(k));
  const locked = (k) => left(k) <= 0;
  const mins = (s) => Math.max(1, Math.ceil(s / 60));
  // Short text for a game tile: '' (not played yet), '⏱ 12 min left' or '🔒 Tomorrow'.
  function label(k) {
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
