// Book Nook (Maki): picture books in 3 levels for a growing reader.
//   Level 1 = 1 or 2 short sentences a page, Level 2 = a few sentences, Level 3 = longer chapters.
//   A− / A+ change the text size (kept), 🔊 reads the page aloud, any word can be tapped to hear it.
//   After the last page: 3 questions with the no-guessing rules (shared/ask.js).
// Stories and characters are original (themes she loves: ice magic, ocean sailing, singing star girls…).
// In every question the FIRST answer is right; the game shuffles them.
'use strict';

const BOOKS = [
  /* ---------- Level 1: Easy ---------- */
  { id: 'lumi-snow', level: 1, icon: '❄️', title: 'Lumi Makes Snow', color: '#cfe9ff', pages: [
    ['👧❄️', 'This is Lumi. Lumi has magic hands.'],
    ['✨🖐️', 'Lumi waves her hand. Snow falls down!'],
    ['👭', 'Her sister Bree likes the snow.'],
    ['⛄', 'They make a big snowman.'],
    ['🥕⛄', 'Bree gives him a nose. It is a carrot!'],
    ['😄❤️', '"Snow is fun with you," says Bree.'],
  ], q: [
    ['What can Lumi make with her hands?', 'Snow', 'Rain', 'Cake'],
    ['Who is Bree?', 'Lumi\'s sister', 'Lumi\'s dog', 'A snowman'],
    ['What is the snowman\'s nose?', 'A carrot', 'A rock', 'A hat'],
  ] },
  { id: 'nalu-boat', level: 1, icon: '🌊', title: 'Nalu and the Boat', color: '#c8f1ec', pages: [
    ['👧🏝️', 'Nalu lives on an island.'],
    ['⛵', 'She has a little red boat.'],
    ['🌊⛵', 'Nalu sails on the big blue sea.'],
    ['🐢', 'A sea turtle swims next to her.'],
    ['🐢⛵', 'The turtle shows her the way home.'],
    ['🏝️😊', 'Nalu waves. "Thank you, turtle!"'],
  ], q: [
    ['Where does Nalu live?', 'On an island', 'In a city', 'On a farm'],
    ['What color is her boat?', 'Red', 'Green', 'Pink'],
    ['Who helps Nalu find the way home?', 'A sea turtle', 'A bird', 'A fish'],
  ] },
  { id: 'star-girls', level: 1, icon: '🎤', title: 'The Star Girls Sing', color: '#ffd6f0', pages: [
    ['👧👧👧', 'Jia, Bo and Sun are the Star Girls.'],
    ['🎤🎶', 'They love to sing and dance.'],
    ['🌑👾', 'One night, a gray shadow comes.'],
    ['😨', 'The shadow wants to make the town sad.'],
    ['🎤✨', 'The girls sing a happy song. Their song glows!'],
    ['🌟🏙️', 'The shadow runs away. The town is bright again.'],
  ], q: [
    ['What do the Star Girls love to do?', 'Sing and dance', 'Swim and fish', 'Bake and cook'],
    ['What did the shadow want to do?', 'Make the town sad', 'Eat the food', 'Sing a song'],
    ['How did the girls stop the shadow?', 'They sang a happy song', 'They hid under a bed', 'They called the police'],
  ] },
  { id: 'lost-pup', level: 1, icon: '🐶', title: 'Where Is Pip?', color: '#ffe8c2', pages: [
    ['🐶', 'Pip is a little brown pup.'],
    ['❓🏡', 'Oh no! Pip is not in the house.'],
    ['🛏️', 'Is Pip under the bed? No.'],
    ['🌳', 'Is Pip up the tree? No, pups can not climb!'],
    ['📦', 'Is Pip in the box? Yes!'],
    ['🐶💤', 'Pip is in the box. He is fast asleep.'],
  ], q: [
    ['What is Pip?', 'A little pup', 'A cat', 'A bird'],
    ['Where was Pip at the end?', 'In a box', 'Under the bed', 'Up a tree'],
    ['What was Pip doing in the box?', 'Sleeping', 'Eating', 'Barking'],
  ] },
  { id: 'unicorn-cake', level: 1, icon: '🦄', title: 'A Cake for Unicorn', color: '#ead9ff', pages: [
    ['🦄🎂', 'It is Unicorn\'s birthday today.'],
    ['🐰🥚', 'Bunny brings eggs for the cake.'],
    ['🐻🍯', 'Bear brings honey for the cake.'],
    ['🐦🍓', 'Bird brings red berries.'],
    ['🎂🌈', 'They make a rainbow cake!'],
    ['🦄🎉', '"This is the best day!" says Unicorn.'],
  ], q: [
    ['Whose birthday is it?', 'Unicorn\'s', 'Bunny\'s', 'Bear\'s'],
    ['What did Bear bring?', 'Honey', 'Eggs', 'Berries'],
    ['What kind of cake did they make?', 'A rainbow cake', 'A chocolate cake', 'A fish cake'],
  ] },
  { id: 'mermaid-pearl', level: 1, icon: '🧜‍♀️', title: 'Pearl the Mermaid', color: '#c8f1ec', pages: [
    ['🧜‍♀️', 'Pearl is a mermaid. She has a long blue tail.'],
    ['🐠🐠', 'She swims with the fish all day.'],
    ['🦀😢', 'A little crab is sad. He lost his shell.'],
    ['🐚', 'Pearl finds a pink shell for him.'],
    ['🦀😊', 'The crab is happy in his new home.'],
    ['🧜‍♀️💖', 'Helping friends makes Pearl happy too.'],
  ], q: [
    ['What color is Pearl\'s tail?', 'Blue', 'Red', 'Yellow'],
    ['Why was the crab sad?', 'He lost his shell', 'He was hungry', 'He was cold'],
    ['What did Pearl give the crab?', 'A pink shell', 'A fish', 'A rock'],
  ] },

  /* ---------- Level 2: Getting stronger ---------- */
  { id: 'ice-castle', level: 2, icon: '🏰', title: 'Lumi\'s Ice Castle', color: '#cfe9ff', pages: [
    ['🏔️👧', 'Lumi\'s magic grew stronger every day. One morning she built a castle of ice on the mountain.'],
    ['🏰✨', 'The castle sparkled in the sun. It had tall towers and a slide made of snow.'],
    ['😟🌨️', 'But when Lumi felt worried, her magic made a storm. The wind howled and the snow fell hard.'],
    ['👭', 'Bree climbed the mountain to find her. "Don\'t be scared," Bree said, and she held Lumi\'s hand.'],
    ['💙🌤️', 'Lumi took a deep breath. She felt calm, and the storm stopped.'],
    ['🛝😂', 'Then the two sisters slid down the snow slide together, laughing all the way.'],
  ], q: [
    ['What did Lumi build on the mountain?', 'A castle of ice', 'A wooden house', 'A big boat'],
    ['What happened when Lumi felt worried?', 'Her magic made a storm', 'The castle melted', 'She fell asleep'],
    ['What helped Lumi feel calm?', 'Her sister held her hand and she breathed deeply', 'She ate a snack', 'She ran away'],
  ] },
  { id: 'wayfinder', level: 2, icon: '⭐', title: 'Nalu Finds the Way', color: '#c8f1ec', pages: [
    ['👵🌌', 'Grandma taught Nalu how to read the stars. "The stars are a map in the sky," she said.'],
    ['⛵🌅', 'One day, Nalu sailed farther than ever before. She wanted to find a new island.'],
    ['🌫️😮', 'Then a thick fog came. Nalu could not see the land or the sun.'],
    ['🌊👂', 'Nalu closed her eyes and felt the waves. The waves were pushing from the east.'],
    ['🌌⭐', 'At night the fog cleared. Nalu found the bright star that Grandma showed her.'],
    ['🏝️🎉', 'She followed the star and the waves, and in the morning she saw a brand new island!'],
  ], q: [
    ['What did Grandma teach Nalu?', 'How to read the stars', 'How to cook fish', 'How to swim fast'],
    ['Why could Nalu not see the land?', 'A thick fog came', 'It was raining', 'Her boat sank'],
    ['What is the main idea of the story?', 'Nalu used what she learned to find her way', 'Fog is fun', 'Grandma likes boats'],
  ] },
  { id: 'shadow-concert', level: 2, icon: '🌟', title: 'The Shadow Concert', color: '#ffd6f0', pages: [
    ['🎤🎤🎤', 'The Star Girls had a big concert in the park. Everyone in town came to watch.'],
    ['😰', 'But Sun was nervous. "What if I forget the words?" she whispered.'],
    ['🌑👾👾', 'Just then, gray shadows crept across the stage. The lights flickered and the crowd gasped.'],
    ['💪', 'Jia said, "Our song is stronger when we sing together." Bo nodded and smiled at Sun.'],
    ['🎶✨', 'Sun took a breath and sang the first line. Her voice was clear and bright.'],
    ['🌟👏', 'The song filled the park with golden light. The shadows melted away, and the crowd cheered!'],
  ], q: [
    ['Why was Sun nervous?', 'She was afraid she would forget the words', 'She lost her shoes', 'It was raining'],
    ['What made the shadows melt away?', 'The girls\' song full of light', 'A big wind', 'The police'],
    ['What does "nervous" mean?', 'Worried or scared', 'Very happy', 'Very sleepy'],
  ] },
  { id: 'dragon-bakery', level: 2, icon: '🐉', title: 'The Dragon Who Baked', color: '#ffe8c2', pages: [
    ['🐉', 'Ember was a small green dragon. Every dragon in her family loved to roar and fly.'],
    ['🥐❤️', 'But Ember loved something else. She loved to bake bread!'],
    ['🔥🍞', 'Ember used her warm breath to bake. Her bread came out golden and soft.'],
    ['😒🐲', 'Her big brother laughed. "Dragons don\'t bake," he said.'],
    ['🌨️🐲', 'That winter, the dragons were cold and hungry. Ember baked warm bread for everyone.'],
    ['😋🐉', 'Her brother took a bite and smiled. "Dragons DO bake," he said. "The best ones do!"'],
  ], q: [
    ['What did Ember love to do?', 'Bake bread', 'Fight knights', 'Swim'],
    ['How did Ember bake her bread?', 'With her warm breath', 'In a big oven', 'In the sun'],
    ['How did her brother feel at the end?', 'Proud of Ember', 'Angry at Ember', 'Scared of Ember'],
  ] },

  /* ---------- Level 3: Chapter reader ---------- */
  { id: 'frozen-summer', level: 3, icon: '☀️', title: 'Lumi and the Snowy Summer', color: '#cfe9ff', pages: [
    ['☀️🥵', 'It was the hottest summer the village had ever seen. The flowers drooped, the river shrank, and the children were too tired to play.'],
    ['👧💭', 'Lumi wanted to help, but she remembered the storm she had made once when she lost control. What if it happened again?'],
    ['👭🗣️', 'Bree found her sitting by the dry river. "Your magic is part of you," Bree said gently. "Use it with a calm heart."'],
    ['❄️🌧️', 'Lumi closed her eyes and imagined soft, cool snowflakes. Slowly, a gentle snow began to fall, and it melted into the river.'],
    ['🌊🌸', 'By evening the river was flowing again. The flowers lifted their heads, and the children splashed in the cool water.'],
    ['🎉👧', 'The village held a party for Lumi. For the first time, she was not afraid of her magic. She was proud of it.'],
  ], q: [
    ['What problem did the village have?', 'It was too hot and the river was drying up', 'There was too much snow', 'A dragon came'],
    ['Why was Lumi afraid to use her magic?', 'She once made a storm when she lost control', 'She forgot how', 'Her mother said no'],
    ['How did Lumi feel about her magic at the end?', 'Proud', 'Scared', 'Bored'],
  ] },
  { id: 'golden-voices', level: 3, icon: '🎶', title: 'Golden Voices', color: '#ffd6f0', pages: [
    ['🎤🏙️', 'The Star Girls were famous in their city. People said their songs could make anyone smile, even on the grayest day.'],
    ['📻😶', 'One morning, every radio in the city went silent. A shadow called the Hush had stolen all the music.'],
    ['🔍🗺️', 'Jia found a clue: a trail of gray dust that led to the old clock tower at the edge of town.'],
    ['🕰️👾', 'Inside the tower, the Hush was holding every song in a dark jar. "Music is too loud," it hissed.'],
    ['🤝🎶', 'The girls held hands and began to hum, very softly at first. The jar started to crack and glow.'],
    ['💥🌈', 'With one last golden note, the jar burst open. Songs flew back to every radio, and the whole city began to dance.'],
  ], q: [
    ['What did the Hush steal?', 'All the music', 'The clock tower', 'The girls\' shoes'],
    ['What clue led the girls to the tower?', 'A trail of gray dust', 'A map in a book', 'A loud song'],
    ['What happened when the jar burst open?', 'The songs came back and the city danced', 'The tower fell down', 'The Hush became a star'],
  ] },
];

Arena.start({
  prefix: 'maki-books',
  appId: 'books',
  kid: { icon: '🌟', name: 'Maki' },
  app: { icon: '📚', title: 'Book Nook' },
  logo: 'Book <span>Nook</span>',
  groups: ['Level 1 · Easy', 'Level 2 · Getting stronger', 'Level 3 · Chapter reader'],
  badges: [[5, '📗', 'Bookworm'], [15, '📘', 'Page Turner'], [30, '📙', 'Story Star'], [60, '📚', 'Super Reader'], [100, '👑', 'Book Queen']],
  intro: 'For grown-ups: start with Level 1 and move up when a level feels easy. A− / A+ change the text size; 🔊 reads the page; '
    + 'tap any word to hear it. The 3 questions follow the no-guessing rule. Stories and characters are original.',
  games(h) {
    const { el, sfx, award, store, speak, shuffle } = h;
    const GROUPS = ['Level 1 · Easy', 'Level 2 · Getting stronger', 'Level 3 · Chapter reader'];
    const SIZES = [22, 28, 36, 46, 58];

    function startBook(b, view) {
      const box = el('div', 'game-card bk-card');
      view.append(box);
      let page = 0, asker = null;
      const size = () => store.get('size', 2);
      const $b = (s) => box.querySelector(s);
      function draw() {
        const [art, text] = b.pages[page];
        box.innerHTML = `<div class="bk-top"><span>Page ${page + 1} of ${b.pages.length}</span>
            <span class="bk-size"><button data-s="-1" aria-label="Smaller text">A−</button><button data-s="1" aria-label="Bigger text">A+</button></span></div>
          <div class="bk-art" aria-hidden="true">${art}</div>
          <p class="bk-text"></p>
          <div class="bk-nav"><button class="bk-prev" aria-label="Back">◀</button><button class="bk-read">🔊 Read to me</button>
            <button class="bk-next go-btn">${page === b.pages.length - 1 ? 'Questions ▶' : 'Next ▶'}</button></div>`;
        const p = $b('.bk-text');
        p.style.fontSize = `${SIZES[size()]}px`;
        const words = text.split(/\s+/);
        words.forEach((w, i) => {
          const sp = el('span', 'w', w);
          sp.addEventListener('click', () => { speak(w.replace(/[^A-Za-z'-]/g, '')); sp.classList.add('heard'); });
          p.append(sp, i < words.length - 1 ? ' ' : '');
        });
        $b('.bk-prev').disabled = page === 0;
        $b('.bk-prev').addEventListener('click', () => { if (page > 0) { page--; sfx('pick'); draw(); } });
        $b('.bk-next').addEventListener('click', () => { sfx('pick'); if (page < b.pages.length - 1) { page++; draw(); } else quiz(); });
        $b('.bk-read').addEventListener('click', () => speak(text));
        box.querySelectorAll('.bk-size button').forEach((x) => x.addEventListener('click', () => {
          store.set('size', Math.max(0, Math.min(SIZES.length - 1, size() + Number(x.dataset.s))));
          p.style.fontSize = `${SIZES[size()]}px`;
        }));
        box.__bk = { page, words: words.length };
      }
      function quiz() {
        let k = 0, first = 0;
        function one() {
          if (k >= b.q.length) return done();
          const [q, a, ...wrong] = b.q[k];
          k++;
          box.innerHTML = `<div class="sg-top"><span>${b.icon} Question ${k} of ${b.q.length}</span><span>✅ ${first}</span></div><div class="bk-ask"></div>`;
          asker = Ask.mount($b('.bk-ask'), {
            sfx,
            next: () => ({ q, a, c: shuffle([a, ...wrong]) }),
            onRight({ firstTry }) { asker.destroy(); asker = null; if (firstTry) first++; one(); },
          });
        }
        function done() {
          const got = first === 3 ? 3 : first === 2 ? 2 : 1;
          const best = store.get('best', {});
          if (!best[b.id] || got > best[b.id]) { best[b.id] = got; store.set('best', best); }
          award(got, b.title);
          sfx('win');
          const nextBook = BOOKS.find((x) => x.level === b.level && !(store.get('best', {})[x.id]));
          box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2><p class="result"><b>${first}</b> of 3 right first time.</p>
            <p class="note">${got === 3 ? 'Wonderful reading! 📚✨' : 'Read it again and look for the answers. You can do it!'}</p>
            <button class="go-btn bk-again">Read again ↻</button> ${nextBook ? `<a class="go-btn bk-nextbook" href="#${nextBook.id}">Next book: ${nextBook.icon} ${nextBook.title}</a>` : ''}`;
          $b('.bk-again').addEventListener('click', () => { page = 0; draw(); });
        }
        one();
      }
      draw();
      return () => { if (asker) asker.destroy(); if ('speechSynthesis' in window) speechSynthesis.cancel(); };
    }

    return BOOKS.map((b) => {
      const best = store.get('best', {})[b.id];
      return {
        id: b.id, group: GROUPS[b.level - 1], icon: b.icon, title: b.title, color: b.color,
        skill: best ? '⭐'.repeat(best) : `${b.pages.length} pages`,
        blurb: b.pages[0][1], start: (view) => startBook(b, view),
      };
    });
  },
});
window.BOOKS = BOOKS;
