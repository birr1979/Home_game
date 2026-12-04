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
      { id: 'town', title: 'Pocket Town', blurb: 'Play pretend: answer to open each room!', href: 'town/', icon: '🏡', color: '#a7e8a0' },
    ],
  },
  {
    id: 'nati', name: 'Nati', icon: '⚽', color: '#7fe0a5', blurb: 'Football, coding and tech challenges',
    apps: [
      { id: 'football', title: 'Football Club', blurb: 'Penalties, football brain, manager maths and keeper reflexes', href: 'football/', icon: '⚽', color: '#7fe0a5' },
      { id: 'tech', title: 'Tech Lab', blurb: 'Code the striker, binary, secret codes and tech quiz', href: 'tech/', icon: '💻', color: '#9ad9ff' },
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
