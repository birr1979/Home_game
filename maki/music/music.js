// Music Fun (Maki): watch a song's video ONCE, then practise the words.
//   🎬 The video plays inside the page (youtube-nocookie). A cover over it blocks taps, so there are no links to
//      other YouTube videos; our own ▶ / ⏸ buttons control it. It closes itself just before the end, before
//      YouTube can show suggestions, and says "Thanks Maki! Now practise". It is marked watched (once per player).
//   🎤 Sing-along: one line at a time, big text, 🔊 reads the line, tap any word to hear it.
//   🧩 Missing word: a line with a word missing, pick it (no-guessing rules, shared/ask.js).
//   🔀 Line order: put 4 lines of the song in the right order.
// Built-in songs are original. A grown-up can add songs (title, lyrics, official YouTube link) on the menu;
// they are kept in localStorage 'hg-songs' (shared by every player). Watched videos: 'hg-watched' {player: {songId: true}}.
'use strict';

const SONGS = [
  { id: 'ocean-calling', icon: '🌊', title: 'Ocean Calling', color: '#c8f1ec', lyrics: `Out where the blue waves dance and play
I hear the ocean call my name today
My little boat, my sail so bright
I follow stars into the night
Ocean, ocean, take me far
Past the moon and every star
I am brave and I am free
The whole wide world is calling me
The wind is strong, the waves are high
But I keep looking at the sky
My grandma's song is in my heart
It shows me where the islands start
Ocean, ocean, take me far
Past the moon and every star
I am brave and I am free
The whole wide world is calling me` },
  { id: 'snowflake-heart', icon: '❄️', title: 'Snowflake Heart', color: '#cfe9ff', lyrics: `Every snowflake falling down
Is like a crown upon my town
I wave my hand and sparkles fly
Like little stars across the sky
I used to hide, I used to fear
But now I know my heart is here
Snowflake heart, shining bright
Painting all the world in white
I am me and that's okay
I will shine in my own way
The mountain sings a quiet song
It tells me I was strong all along
Snowflake heart, shining bright
Painting all the world in white
I am me and that's okay
I will shine in my own way` },
  { id: 'shine-like-gold', icon: '🎤', title: 'Shine Like Gold', color: '#ffd6f0', lyrics: `One, two, three, we sing as one
Brighter than the morning sun
When the shadows creep and crawl
Our voices rise above them all
Shine, shine, shine like gold
Every note is brave and bold
Hold my hand and sing it loud
Light it up for all the crowd
If you feel scared, just take a breath
This song will be our very best
Side by side we will not fall
Friends forever, that is all
Shine, shine, shine like gold
Every note is brave and bold
Hold my hand and sing it loud
Light it up for all the crowd` },
  { id: 'pizza-party', icon: '🍕', title: 'Pizza Party Dance', color: '#ffe8c2', lyrics: `Put your hands up in the air
Pizza party everywhere
Cheese is stretchy, sauce is red
Wiggle, wiggle with your head
Pizza, pizza, dance with me
One slice, two slice, three
Spin around and touch the floor
Pizza party, I want more
Pepperoni on the top
Jump and jump and never stop
Mushrooms, olives, peppers too
I will share a slice with you
Pizza, pizza, dance with me
One slice, two slice, three
Spin around and touch the floor
Pizza party, I want more` },
];

const MusicStore = {
  custom() { try { return JSON.parse(localStorage.getItem('hg-songs')) || []; } catch (_) { return []; } },
  saveCustom(list) { localStorage.setItem('hg-songs', JSON.stringify(list)); },
  watchedAll() { try { return JSON.parse(localStorage.getItem('hg-watched')) || {}; } catch (_) { return {}; } },
  watched(id) { return !!(this.watchedAll()[Players.active()] || {})[id]; },
  setWatched(id, on) {
    const all = this.watchedAll(), me = Players.active();
    all[me] = all[me] || {};
    if (on) all[me][id] = true; else delete all[me][id];
    localStorage.setItem('hg-watched', JSON.stringify(all));
  },
  resetEveryone(id) { const all = this.watchedAll(); Object.values(all).forEach((m) => delete m[id]); localStorage.setItem('hg-watched', JSON.stringify(all)); },
};
// youtu.be/ID, youtube.com/watch?v=ID, /embed/ID, /shorts/ID or just the 11-letter ID.
function youTubeId(url) {
  const s = String(url || '').trim();
  const m = s.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/) || s.match(/^([\w-]{11})$/);
  return m ? m[1] : '';
}
let ytReady = null;
function loadYouTube() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (!ytReady) {
    ytReady = new Promise((resolve, reject) => {
      window.onYouTubeIframeAPIReady = () => resolve(window.YT);
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = () => { ytReady = null; reject(new Error('offline')); };
      document.head.append(s);
    });
  }
  return ytReady;
}

Arena.start({
  prefix: 'maki-music',
  appId: 'music',
  kid: { icon: '🌟', name: 'Maki' },
  app: { icon: '🎵', title: 'Music Fun' },
  logo: 'Music <span>Fun</span>',
  groups: ['My Movie Songs', 'Sing-Along Songs'],
  badges: [[5, '🎵', 'Hummer'], [15, '🎶', 'Singer'], [30, '🎤', 'Star Singer'], [60, '🌟', 'Pop Star'], [100, '👑', 'Music Queen']],
  intro: 'For grown-ups: tap 🔑 Grown-up on the Home page, then come back here to add a song: its title, the words, and the link to the '
    + 'OFFICIAL video on YouTube. Each player can watch a video once (you can allow it again); after that they practise the words.',
  menuExtra(view) { if (Players.isGrownup()) view.append(songManager()); },
  games(h) {
    const { el, sfx, award, store, speak, shuffle, rand } = h;
    const me = () => (Players.info() && Players.info().id !== 'grownup' ? Players.info().name : 'Maki');

    function startSong(song, view) {
      const box = el('div', 'game-card mu-card');
      view.append(box);
      const lines = song.lyrics.split('\n').map((l) => l.trim()).filter(Boolean);
      let player = null, poll = 0, asker = null, timers = [];
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));
      const $b = (s) => box.querySelector(s);
      const stopVideo = () => { clearInterval(poll); if (player) { try { player.destroy(); } catch (_) {} player = null; } };
      const stopAll = () => { stopVideo(); if (asker) { asker.destroy(); asker = null; } timers.forEach(clearTimeout); timers = []; if ('speechSynthesis' in window) speechSynthesis.cancel(); };

      function home(thanks) {
        stopAll();
        const vid = youTubeId(song.yt), seen = MusicStore.watched(song.id);
        box.innerHTML = `<h2>${song.icon} ${song.title}</h2>
          ${thanks ? `<div class="mu-thanks"><b>🎉 Thanks ${me()}!</b><span>Now practise the words! 🎤</span></div>` : ''}
          ${vid && !seen ? `<p class="note">🎬 You can watch the video <b>one time</b>. Watch and listen closely!</p><button class="go-btn mu-watch">🎬 Watch the video</button>` : ''}
          ${vid && seen && !thanks ? '<p class="note">🎬 Video watched ✓ Now you know the tune. Practise the words!</p>' : ''}
          <div class="mu-modes">
            <button data-m="sing"><b>🎤</b>Sing-along<span>line by line</span></button>
            <button data-m="gap"><b>🧩</b>Missing word<span>pick the word</span></button>
            <button data-m="order"><b>🔀</b>Line order<span>put lines in order</span></button>
          </div>`;
        if ($b('.mu-watch')) $b('.mu-watch').addEventListener('click', () => watch(vid));
        box.querySelectorAll('.mu-modes button').forEach((b) => b.addEventListener('click', () => { sfx('pick'); ({ sing, gap, order })[b.dataset.m](); }));
        if (thanks) { sfx('win'); speak(`Thanks ${me()}! Now practise the words.`); }
      }

      /* ---------- 🎬 Watch once ---------- */
      function watch(vid) {
        stopAll();
        box.innerHTML = `<h2>${song.icon} ${song.title}</h2>
          <div class="mu-video"><div id="mu-player"></div><div class="mu-cover" aria-hidden="true"></div></div>
          <div class="mu-vctl"><button class="go-btn mu-play">▶ Play</button><button class="mu-pause">⏸ Pause</button></div>
          <p class="note mu-vmsg">Loading the video…</p>`;
        let started = false;
        const finish = () => { if (!player) return; stopVideo(); MusicStore.setWatched(song.id, true); home(true); };
        loadYouTube().then((YT) => {
          if (!box.isConnected) return;
          player = new YT.Player('mu-player', {
            host: 'https://www.youtube-nocookie.com', videoId: vid,
            playerVars: { controls: 0, disablekb: 1, fs: 0, rel: 0, modestbranding: 1, iv_load_policy: 3, playsinline: 1 },
            events: {
              onReady: () => { $b('.mu-vmsg').textContent = 'Tap ▶ Play. Watch closely: only one time!'; },
              onStateChange: (e) => {
                if (e.data === YT.PlayerState.PLAYING) { started = true; $b('.mu-vmsg').textContent = '🎶 Listen to the words…'; }
                if (e.data === YT.PlayerState.ENDED) finish();
              },
              onError: () => { $b('.mu-vmsg').textContent = 'This video can not play here. Ask a grown-up to check the link.'; },
            },
          });
          // Close a moment before the end, before YouTube can show other videos.
          poll = setInterval(() => {
            try { const d = player.getDuration(), t = player.getCurrentTime(); if (started && d > 0 && t >= d - 0.8) finish(); } catch (_) {}
          }, 250);
        }).catch(() => { $b('.mu-vmsg').textContent = 'No internet, so no video right now. You can still practise the words!'; });
        $b('.mu-play').addEventListener('click', () => { try { player.playVideo(); } catch (_) {} });
        $b('.mu-pause').addEventListener('click', () => { try { player.pauseVideo(); } catch (_) {} });
        box.__mu = { finish }; // for tests
      }

      /* ---------- 🎤 Sing-along ---------- */
      function sing() {
        stopAll();
        let i = 0;
        const size = () => store.get('size', 1);
        const SIZES = [24, 32, 42, 54];
        box.innerHTML = `<div class="bk-top"><span>🎤 Line <b class="mu-n">1</b> of ${lines.length}</span>
            <span class="bk-size"><button data-s="-1" aria-label="Smaller text">A−</button><button data-s="1" aria-label="Bigger text">A+</button></span></div>
          <div class="mu-lines"></div>
          <div class="bk-nav"><button class="bk-prev" aria-label="Back">◀</button><button class="bk-read">🔊 Read the line</button><button class="go-btn mu-next">Next ▶</button></div>`;
        const wrap = $b('.mu-lines');
        lines.forEach((l, k) => {
          const p = el('p', 'mu-line');
          l.split(/\s+/).forEach((w, j, arr) => {
            const sp = el('span', 'w', w);
            sp.addEventListener('click', () => speak(w.replace(/[^A-Za-z'-]/g, '')));
            p.append(sp, j < arr.length - 1 ? ' ' : '');
          });
          p.dataset.k = k;
          wrap.append(p);
        });
        function draw() {
          wrap.style.fontSize = `${SIZES[size()]}px`;
          wrap.querySelectorAll('.mu-line').forEach((p, k) => { p.classList.toggle('now', k === i); p.classList.toggle('past', k < i); p.hidden = k < i - 1 || k > i + 1; });
          $b('.mu-n').textContent = i + 1;
          $b('.bk-prev').disabled = i === 0;
          $b('.mu-next').textContent = i === lines.length - 1 ? 'Finish 🎉' : 'Next ▶';
        }
        $b('.bk-prev').addEventListener('click', () => { if (i > 0) { i--; draw(); } });
        $b('.bk-read').addEventListener('click', () => speak(lines[i]));
        $b('.mu-next').addEventListener('click', () => {
          sfx('pick');
          if (i < lines.length - 1) { i++; draw(); return; }
          award(1, `Sang ${song.title}`); sfx('win');
          box.innerHTML = `<h2>🎤 Bravo, ${me()}!</h2><p class="result">You sang all ${lines.length} lines of ${song.title}!</p>
            <p class="note">Next: try 🧩 Missing word without looking.</p><button class="go-btn mu-back">More practice ▶</button>`;
          $b('.mu-back').addEventListener('click', () => home(false));
        });
        box.querySelectorAll('.bk-size button').forEach((x) => x.addEventListener('click', () => { store.set('size', Math.max(0, Math.min(SIZES.length - 1, size() + Number(x.dataset.s)))); draw(); }));
        draw();
      }

      /* ---------- 🧩 Missing word ---------- */
      const wordsOf = (l) => l.split(/\s+/).map((w) => w.replace(/[^A-Za-z']/g, '')).filter(Boolean);
      const allWords = [...new Set(lines.flatMap(wordsOf).filter((w) => w.length >= 3).map((w) => w.toLowerCase()))];
      function gapQuestion() {
        for (let tries = 0; tries < 50; tries++) {
          const line = lines[rand(0, lines.length - 1)], ws = wordsOf(line).filter((w) => w.length >= 3);
          if (!ws.length) continue;
          const pickW = ws[rand(0, ws.length - 1)], low = pickW.toLowerCase();
          const others = shuffle(allWords.filter((w) => w !== low));
          if (others.length < 2) continue;
          const shown = line.replace(new RegExp(`\\b${pickW.replace(/'/g, "\\'")}\\b`), '_____');
          return { q: `🎵 ${shown}`, a: low, c: shuffle([low, others[0], others[1]]) };
        }
        return { q: `🎵 ${lines[0]}: how many words?`, a: String(lines[0].split(/\s+/).length) };
      }
      function gap() {
        stopAll();
        let k = 0, first = 0;
        const N = 8;
        box.innerHTML = '<div class="sg-top"><span class="mu-count"></span><span class="mu-first"></span></div><div class="mu-ask"></div>';
        function one() {
          if (k >= N) return done();
          k++;
          $b('.mu-count').textContent = `🧩 Word ${k} / ${N}`;
          $b('.mu-first').textContent = `✅ ${first}`;
          if (asker) asker.destroy();
          asker = Ask.mount($b('.mu-ask'), { sfx, next: gapQuestion, onRight({ firstTry }) { if (firstTry) first++; later(one, 300); } });
        }
        function done() {
          asker.destroy(); asker = null;
          const got = first >= 7 ? 3 : first >= 5 ? 2 : 1;
          award(got, `${song.title}: missing words`); sfx('win');
          box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2><p class="result"><b>${first}</b> of ${N} right first time.</p>
            <p class="note">${got === 3 ? 'You know this song! 🎶' : 'Sing it once more with 🎤 Sing-along, then try again.'}</p><button class="go-btn mu-back">More practice ▶</button>`;
          $b('.mu-back').addEventListener('click', () => home(false));
        }
        one();
      }

      /* ---------- 🔀 Line order ---------- */
      function order() {
        stopAll();
        if (lines.length < 4) { home(false); return; }
        let set = 0, clean = 0;
        const SETS = 3;
        function round() {
          if (set >= SETS) return done();
          set++;
          const start = rand(0, lines.length - 4), part = lines.slice(start, start + 4);
          let at = 0, wrong = 0;
          box.innerHTML = `<div class="sg-top"><span>🔀 Set ${set} / ${SETS}</span><span>✅ ${clean}</span></div>
            <p class="note">Tap the lines in the order you sing them.</p><ol class="mu-done"></ol><div class="mu-pool"></div><p class="sg-msg mu-msg"></p>`;
          const pool = $b('.mu-pool');
          let order = shuffle(part.map((l, i) => i));
          while (order.every((x, i) => x === i)) order = shuffle(order);
          order.forEach((i) => {
            const b = el('button', 'mu-chip', part[i]);
            b.dataset.i = i;
            b.addEventListener('click', () => {
              if (Number(b.dataset.i) === at || part[Number(b.dataset.i)] === part[at]) {
                sfx('right'); at++;
                $b('.mu-done').append(el('li', '', part[Number(b.dataset.i)])); b.remove();
                if (at === 4) { if (!wrong) clean++; $b('.mu-msg').textContent = wrong ? 'Done! ✔' : 'Perfect order! 🌟'; later(round, 1200); }
                return;
              }
              wrong++; sfx('wrong');
              b.classList.remove('oops'); void b.offsetWidth; b.classList.add('oops');
              if (wrong >= 2) {
                $b('.mu-msg').innerHTML = '<b>🙅 No guessing!</b> Here is the right order. Read it, then try a new part.';
                pool.innerHTML = '';
                $b('.mu-done').innerHTML = part.map((l) => `<li>${l}</li>`).join('');
                set--; later(round, 3800);
              } else $b('.mu-msg').textContent = 'Not that one. Sing it in your head from the start. 🎶';
            });
            pool.append(b);
          });
          box.__mu = { part, at: () => at };
        }
        function done() {
          const got = clean >= 3 ? 3 : clean >= 2 ? 2 : 1;
          award(got, `${song.title}: line order`); sfx('win');
          box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2><p class="result"><b>${clean}</b> of ${SETS} sets with no mistakes.</p>
            <button class="go-btn mu-back">More practice ▶</button>`;
          $b('.mu-back').addEventListener('click', () => home(false));
        }
        round();
      }

      home(false);
      return stopAll;
    }

    const custom = MusicStore.custom().map((c) => ({ ...c, custom: true }));
    return [...custom, ...SONGS].map((song) => ({
      id: song.id, group: song.custom ? 'My Movie Songs' : 'Sing-Along Songs', icon: song.icon || '🎵', title: song.title,
      color: song.color || '#ffd6f0', skill: song.yt ? (MusicStore.watched(song.id) ? '🎬 watched · practise' : '🎬 video + words') : 'Words practice',
      blurb: song.lyrics.split('\n').find((l) => l.trim()) || '', start: (view) => startSong(song, view),
    }));
  },
});

// Grown-up: add, remove and re-allow songs (shown on the menu in Grown-up mode only).
function songManager() {
  const box = document.createElement('section');
  box.className = 'game-card mu-admin';
  const list = MusicStore.custom();
  box.innerHTML = `<h2>🔑 Add a song</h2>
    <p class="note">Paste the words from the song's official lyrics and the link to the <b>official</b> video on YouTube. Songs are saved on this device for every player.</p>
    <div class="mu-form"><input class="mu-title" placeholder="Song title (for example: My Favourite Song)"><input class="mu-icon" placeholder="Emoji, like 🌊 or ❄️" maxlength="4">
    <input class="mu-yt" placeholder="YouTube link (https://www.youtube.com/watch?v=…)"><textarea class="mu-lyrics" rows="8" placeholder="Song words, one line per line"></textarea>
    <button class="go-btn mu-save">Save song</button><p class="mu-err"></p></div>
    ${list.length ? `<h3>Your songs</h3>${list.map((s) => `<div class="hg-line"><span>${s.icon || '🎵'} ${s.title.replace(/</g, '&lt;')}</span><button data-again="${s.id}">Allow video again</button><button data-del="${s.id}">Delete</button></div>`).join('')}` : ''}`;
  box.querySelector('.mu-save').addEventListener('click', () => {
    const title = box.querySelector('.mu-title').value.trim(), lyrics = box.querySelector('.mu-lyrics').value.trim();
    const yt = box.querySelector('.mu-yt').value.trim(), icon = box.querySelector('.mu-icon').value.trim() || '🎵';
    const err = box.querySelector('.mu-err');
    if (!title || lyrics.split('\n').filter((l) => l.trim()).length < 4) { err.textContent = 'Add a title and at least 4 lines of words.'; return; }
    if (yt && !youTubeId(yt)) { err.textContent = 'That YouTube link does not look right.'; return; }
    const all = MusicStore.custom();
    all.unshift({ id: `song-${Date.now().toString(36)}`, title, icon, yt: youTubeId(yt), lyrics });
    MusicStore.saveCustom(all);
    location.reload();
  });
  box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    if (!confirm('Delete this song?')) return;
    MusicStore.saveCustom(MusicStore.custom().filter((s) => s.id !== b.dataset.del)); location.reload();
  }));
  box.querySelectorAll('[data-again]').forEach((b) => b.addEventListener('click', () => { MusicStore.resetEveryone(b.dataset.again); b.textContent = 'Allowed ✓'; }));
  return box;
}
window.SONGS = SONGS;
window.MusicStore = MusicStore;
