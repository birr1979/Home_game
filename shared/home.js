// Shared by every page: the list of games on the Home screen and the breadcrumb bar.
// To add a game: make a folder with its own index.html, then add it to HOME_GAMES.
'use strict';

const HOME_GAMES = [
  {
    id: 'baby', title: 'Baby Learn', blurb: 'Animals, colours, numbers, ABC, words and songs',
    href: 'baby/', icon: '👶', color: '#ff8fb8',
  },
  {
    id: 'quest', title: 'Star Quest', blurb: 'Jump, think and focus games for big kids',
    href: 'quest/', icon: '🌟', color: '#ffd166',
  },
  {
    id: 'town', title: 'Pocket Town', blurb: 'Play pretend: feed, dress up and shop',
    href: 'town/', icon: '🏡', color: '#ffd23f',
  },
  {
    id: 'dash', title: 'Dash Robot', blurb: 'Dances, songs and sight words with Dash',
    href: 'dash/', icon: '🤖', color: '#7fd3ff',
  },
];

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
