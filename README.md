# Home Games

Our family's games in one installable, offline-ready web app (PWA). The **Home** screen asks
"Who is playing?" and shows one tile per kid; each kid's page lists their apps. A breadcrumb bar at the
top of each page (🏠 Home › 👶 Amen › 🤖 Dash Robot › 🔤 Sight Words) shows where you are and takes you
back with one tap.

| Kid | App | Folder | What it is |
| --- | --- | --- | --- |
| 👶 Amen | Baby Learn | `amen/baby/` | Big flash cards for babies, a tap party and lullabies |
| 👶 Amen | Dash Robot | `amen/dash/` | Make a Wonder Workshop Dash robot dance, sing along and teach sight words |
| 🌟 Maki | Star Quest | `maki/quest/` | A jump-and-answer adventure, reading games, brain games, coding and calm |
| 🌟 Maki | Pocket Town | `maki/town/` | A pretend-play sandbox; rooms open with a question |
| ⚽ Nati | Football Club | `nati/football/` | Penalty shootout, football quiz, manager maths, keeper reflexes |
| ⚽ Nati | Tech Lab | `nati/tech/` | Code the Striker, binary numbers, secret codes, tech quiz |

Old links (`baby/`, `dash/`, `quest/`, `town/`) redirect to the new folders.

### No guessing

Every question in the app follows the same rules (`shared/ask.js`):

- Number answers are **typed** on a number pad, so there is nothing to tap through.
- Choice answers stay **locked for a moment** (longer for longer questions) so the question gets read first.
- **Two wrong answers** show "🙅 No guessing!" and swap in a **new question**, which earns no first-try credit.
- Stars count answers that were **right the first time**.

### Add a new app

1. Make a folder inside the kid's folder with its own `index.html` (copy `amen/dash/index.html` for the header, breadcrumbs and styles, or `nati/tech/` for an Arena app).
2. Add it to the kid's `apps` in `KIDS` in `shared/home.js`, and call `renderCrumbs(...)` on its page.
3. Add its files to `ASSETS` in `sw.js` and bump `CACHE`.

## Baby Learn (Amen)

Made for a baby on a grown-up's lap. The launch screen has 16 big tiles: Animals, Colours, Numbers, ABC,
Shapes, Food, Vehicles, My Body, First Words, Nature, Robots & AI, **Look & See** (black, white and red
patterns, which young babies see best), **Peekaboo** (two hands hide an animal; a tap opens them), **Tap Party** (every tap makes a burst and a note), **Lullabies**
and **Surprise!** (a mix of everything).

- Each card fills the screen with a big picture and word, and the device's voice says it.
- A tap **anywhere** goes to the next card (fast double taps count once), and swiping goes back or forward.
- ▶ plays the cards by itself, and 🔊 mutes.
- To leave, **hold** the ⬅ button for a second, so little hands can't exit by accident.
- Where the device allows it, cards go full screen and the screen stays awake.

Content is in `amen/baby/cards.js`.

## Star Quest (Maki)

For big kids (about 8 to 10). Every game is short and gives stars straight away; stars earn badges
(🥉 5, 🥈 15, 🥇 30, 🏆 60, 👑 100).

- **Jump Quest** (Adventure): an original side-scroller with two sister heroes, Ruby and Jade. Run, jump,
  collect gems and bounce on springs through 5 worlds. Locked gates ask a question: adding and taking away,
  times tables (typed), spelling, science and world facts, and (Library Land) word meanings and sound-alike words. Arrow keys / WASD / Space, or the on-screen buttons.
- **Reading** (about grade 4, read fast *and* understand): **Flash Words** (a word flashes, pick it from
  look-alikes; the flash gets faster), **True or Silly?** (60 seconds of quick sentence decisions),
  **Fill the Gap** (choose the word that fits), **Spelling Bee** (hear a word and a sentence, then type it on a letter keyboard) and **Story Time** (12 short stories: words per minute, then
  3 questions without looking back; tap a word to hear it; "done" unlocks only after real reading time;
  an optional **reading guide** lights up each word at 100 to 200 words a minute).
- **Maths**: **Times Tables** (tables 2 to 12). Each table has 3 steps: 👀 **Learn** (dot pictures, skip counting
  and a trick for that table), ✏️ **Practise** (fill the ladder 1 to 10 in order) and 🏆 **Challenge** (10 mixed facts,
  typed, including turn-around and missing-number facts). 10 of 10 first time masters a table. A tappable
  **Times Grid** shows each fact as a rectangle and turns gold for mastered tables. 🎲 Mix tests tables 2 to 10.
- **Today's Mission**: 3 games a day (a reading game, a Brain Gym game and one more). All 3 give +3 bonus
  stars and grow a 🔥 streak of days in a row.
- **Brain Gym**: **Stop & Go** (tap the stars, freeze for stop signs: self-control), **Memory Lights**
  (copy a growing pattern: working memory), **Find It** (spot the different picture: focused looking).
- **Code**: **Robot Path**, 8 levels: plan a list of moves (⬆️ ↩️ ↪️ and ×2 / ×3 repeat blocks) that gets the robot to the star. Fewest steps = 3 stars.
- **Calm & Focus**: **Calm Breath** (one minute of box breathing with a bubble) and **Focus Timer**
  (5 to 25 minute homework sprints, each followed by a movement break).

These are practice games, not a treatment for attention difficulties. Levels and questions are in
`maki/quest/jump.js`, reading games and their content in `maki/quest/reading.js`, Times Tables in `maki/quest/maths.js`, everything else in `maki/quest/quest.js`.
Shared questions are in `shared/questions.js` and the coding puzzles in `shared/coder.js`.

## Players (no login)

Each kid has their own progress on the device: stars, unlocked levels, time used today. Tap your name on the Home
page to play as you; the chip at the top right of every page shows who is playing (tap it to switch).
**🔑 Grown-up** (asks for a PIN, made the first time) has its own progress and no time limits, so testing never
unlocks anything for the kids. Grown-up settings on the Home page: time limit per game (20 / 25 / 30 minutes),
PINs for each kid (so they can't play as each other), and "start fresh" per player.
Progress saved before players existed was moved to the Grown-up, so the kids start clean.

## Book Nook and Music Fun (Maki)

- **Book Nook**: 12 original picture books in 3 levels (Level 1 = one or two short sentences a page). A− / A+ text size,
  🔊 Read to me, tap any word to hear it, then 3 no-guessing questions. Themes she loves: ice magic, an ocean voyager,
  the singing Star Girls, a mermaid, a baking dragon.
- **Music Fun**: watch a song's video **once** (inside the page, with a cover so there are no links to other YouTube
  videos; it closes just before the end and says "Thanks Maki! Now practise the words"), then 🎤 Sing-along,
  🧩 Missing word and 🔀 Line order. 4 original songs are built in. In Grown-up mode, add a song on the Music Fun menu:
  title, the words (pasted from the official lyrics) and the official YouTube link. "Allow video again" resets it.

## School Fun (Nati)

Grade 6, 7 and 8 **maths** (made fresh every time; whole-number answers are typed) and **science**, plus **¡Español!**:
Spanish Words, Fútbol en Español, Phrases, Números (type the number) and Listen & Choose (uses the device's Spanish voice).
Today's Challenges work here too.

## Daily time limit and challenges

- **20 minutes per game per day** (`PlayTime` in `shared/home.js`): after that the game locks until tomorrow with a
  friendly "Time for something new!" card, so the kids move on instead of replaying one easy game. Time only counts
  while the screen is on and touched in the last minute; a 5-minute warning shows first. Tiles show minutes left.
  Calm Breath and the homework Focus Timer don't count. Pocket Town counts as one game.
  Grown-ups can change the limit with `localStorage['playtime-limit']` (seconds).
- **Today's Challenges** (Football Club and Tech Lab): 3 a day from different games. Each +2 ⭐; all 3 = +3 ⭐ and a 🎖️ medal.

## Football Club and Tech Lab (Nati)

For an older kid who loves football and technology. Stars and badges (🥉 Rookie to 👑 Legend) are shared by both apps.

- **World Cup**: pick one of 20 countries, play a group of 4 (3 matches, live table, top 2 go through),
  then the quarter-final, semi-final and final. Same rules as Cup Run.
- **Cup Run**: pick a crest and win 4 knockout matches (Round of 16 to the Final). Every chance is a question:
  right first time = goal, right after a miss = saved, two wrong = the rivals counter-attack. Draws go to penalties. Trophies are kept in a cabinet.
- **Penalty Shootout**: answer a question first (right first time = slow-motion aim), tap twice to aim, then
  go in goal and pick a side before they shoot. 5 kicks each, then sudden death.
- **Football Brain**: rules, World Cup, players, clubs and positions (only facts that don't go out of date).
- **Manager Maths**: typed answers about tickets, wages, goals per game and league points.
- **Keeper Reflex**: 30 shots; save the real ones, ignore the red fakes (speed + self-control).
- **Code the Striker**: 9 levels of dribbling past defenders with a program, loops included.
- **Typing Trainer**: touch typing in 5 lessons (home row, top row, bottom row, football lines, coder lines).
  Colour-coded fingers, the next key glows, wrong keys don't move on. Words per minute and accuracy; 2 ⭐ unlocks the next lesson.
- **Logic Gates**: AND / OR / NOT circuits. Set the switches so the bulb lights, then Test; two failed tests bring a new circuit.
- **Binary Bits**: build numbers from bit cards, then read binary numbers.
- **Secret Codes**: crack Caesar-cipher messages (with a decoder strip).
- **Tech Quiz**: computers, the internet, AI and staying safe online.

Content is in `nati/natibank.js`; the apps are `nati/football/football.js` and `nati/tech/tech.js` on top of `shared/arena.js`.

## Dash Robot (Amen)

Connects to Dash over **Web Bluetooth**, which works in **Chrome or Edge on a computer or Android**
(not on iPhone or iPad). Press Dash's button to wake it, close the Wonder app, then tap **Connect Dash**.

- **Dances**: 15 dances with moves, soft lights and Dash's own sounds
- **Kids Songs**: 11 nursery songs that play from the device while Dash dances along
- **Sight Words**: the first 100 Fry sight words as flash cards, said and spelled out loud, with a hands-free show
- **Sounds**: animals, giggles, vehicles and every built-in Dash sound
- **Moves & Colours**: 25 single moves, colours and a brightness slider

The bright white eye light always stays off. Every travelling move returns to where it started
(within about half a metre). Without a robot, everything except Dash's own sounds still plays,
and the little Dash in the bottom bar copies the lights and head.
The content in `amen/dash/data.js` is generated from the Python Dash project (`D:\DASH ROBOT`).

## Pocket Town

A pretend-play sandbox. There are no scores and no rules: explore the rooms and play with whatever you find there.

### How to play

The game opens on a title screen. Tap **Play** to start, or **How to play** for an 8-step picture guide; the **?** button in the game opens the guide again.

- **Drag anyone or anything.** Things drop onto beds, shelves, tables and the floor.
- **Feed a friend:** drop food on their mouth.
- **Dress up:** drop a hat, crown or bow on someone's head.
- **Hand them something:** drop it on their hand.
- **Bedtime:** put a friend on the bed and they fall asleep.
- **Tap to discover:** the wardrobe (hats), toy box (toys), fridge (food), oven (treats), lamps (lights on or off), the apple tree, the flower bush, and the sun (day or night).
- Tap a friend to make them hop. Swipe the background, or use the arrows and room buttons, to move between rooms.

The town is saved automatically on the device. ↺ starts it over.

**Room locks:** each day only the bedroom is open. To go into the next room, answer a question
(typed maths or a word question, with the no-guessing rules). Rooms open one at a time, in order, and
lock again the next day.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Home screen: one tile per kid |
| `amen/`, `maki/`, `nati/` `index.html` | Each kid's page: their apps |
| `shared/home.js` | The kids and their apps (`KIDS`), tiles, breadcrumbs (`renderCrumbs`) and service worker set-up |
| `shared/app.css`, `shared/crumbs.css` | Look of the Home, kid and Dash pages; the breadcrumb bar (used by every page) |
| `shared/ask.js`, `shared/ask.css` | The no-guessing question box used by every app |
| `shared/questions.js` | Shared question bank (word meanings, typed maths) for Maki's apps |
| `shared/coder.js`, `shared/coder.css` | Coding puzzles: Robot Path (Maki) and Code the Striker (Nati) |
| `shared/arena.js`, `shared/arena.css` | App frame for Nati's apps: menu, stars, badges, routes and quiz rounds |
| `maki/town/index.html`, `maki/town/style.css`, `maki/town/game.js` | Pocket Town: page, rooms and UI, and all its art, physics, sound, room locks and saving |
| `amen/dash/index.html`, `amen/dash/dash.css`, `amen/dash/dash.js` | Dash Robot: page, styles, and Bluetooth, moves, songs, speech and sections |
| `amen/dash/data.js` | Dash content: dances, sight words and sound names |
| `shared/musicbox.js` | Kids' songs and the music box that plays them (Dash and Baby Learn) |
| `amen/baby/index.html`, `amen/baby/baby.css`, `amen/baby/baby.js`, `amen/baby/cards.js` | Baby Learn: page, styles, logic and card content |
| `maki/quest/index.html`, `maki/quest/quest.css`, `maki/quest/quest.js`, `maki/quest/jump.js`, `maki/quest/reading.js` | Star Quest: page, styles, menu and mini-games, the Jump Quest platformer, and the reading games |
| `nati/natibank.js`, `nati/nati.css`, `nati/football/`, `nati/tech/` | Nati's question bank, styles, Football Club and Tech Lab |
| `baby/`, `dash/`, `quest/`, `town/` | Redirects from the old addresses |
| `sw.js` | Service worker that makes every game work offline |
| `manifest.webmanifest`, `icons/` | Lets the app be installed to the home screen |
| `.github/workflows/pages.yml` | Deploys to GitHub Pages on every push to `main` |

There is no build step and there are no dependencies.

## Run locally

A service worker needs `http://localhost` (or HTTPS), so serve the folder rather than opening the file directly:

```sh
npx serve .
# or
python -m http.server 8000
```

## Publish with GitHub Pages

1. Push to the `main` branch.
2. On GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions** (one-time setup).
3. The app is published at `https://<user>.github.io/Home_game/` (Pocket Town at `.../maki/town/`, Dash at `.../amen/dash/`).

On a phone or tablet, open that address and choose **Add to Home Screen** (Safari) or **Install** (Chrome or Edge).

## Releasing an update

Change `CACHE` in `sw.js` (for example `home-games-v22`) whenever you change any file, and list new files in `ASSETS`. Otherwise players who installed the app may keep seeing the old version.
