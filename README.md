# Home Games

Our family's games in one installable, offline-ready web app (PWA). The **Home** screen lists every
game, and a breadcrumb bar at the top of each page (🏠 Home › 🤖 Dash Robot › 🔤 Sight Words) shows
where you are and takes you back with one tap.

| Game | Folder | What it is |
| --- | --- | --- |
| Baby Learn | `baby/` | Big flash cards for babies, a tap party and lullabies |
| Star Quest | `quest/` | Big-kid games: a jump-and-answer adventure, brain games, calm breathing and a focus timer |
| Pocket Town | `town/` | A pretend-play sandbox (below) |
| Dash Robot | `dash/` | Make a Wonder Workshop Dash robot dance, sing along and teach sight words |

### Add a new game

1. Make a folder with its own `index.html` (copy `dash/index.html` for the header, breadcrumbs and styles).
2. Add it to `HOME_GAMES` in `shared/home.js`, and call `renderCrumbs(...)` on its page.
3. Add its files to `ASSETS` in `sw.js` and bump `CACHE`.

## Baby Learn

Made for a baby on a grown-up's lap. The launch screen has 15 big tiles: Animals, Colours, Numbers, ABC,
Shapes, Food, Vehicles, My Body, First Words, Nature, Robots & AI, **Look & See** (black, white and red
patterns, which young babies see best), **Tap Party** (every tap makes a burst and a note), **Lullabies**
and **Surprise!** (a mix of everything).

- Each card fills the screen with a big picture and word, and the device's voice says it.
- A tap **anywhere** goes to the next card (fast double taps count once), and swiping goes back or forward.
- ▶ plays the cards by itself, and 🔊 mutes.
- To leave, **hold** the ⬅ button for a second, so little hands can't exit by accident.
- Where the device allows it, cards go full screen and the screen stays awake.

Content is in `baby/cards.js`.

## Star Quest

For big kids (about 8 to 10). Every game is short and gives stars straight away; stars earn badges
(🥉 5, 🥈 15, 🥇 30, 🏆 60, 👑 100).

- **Jump Quest** (Adventure): an original side-scroller with two sister heroes, Ruby and Jade. Run, jump,
  collect gems and bounce on springs through 5 worlds. Locked gates ask a question: adding and taking away,
  times tables, spelling, science and world facts, and (Library Land) word meanings and sound-alike words. Arrow keys / WASD / Space, or the on-screen buttons.
- **Reading** (about grade 4, read fast *and* understand): **Flash Words** (a word flashes, pick it from
  look-alikes; the flash gets faster), **True or Silly?** (60 seconds of quick sentence decisions),
  **Fill the Gap** (choose the word that fits) and **Story Time** (12 short stories: words per minute, then
  3 questions without looking back; tap a word to hear it; "done" unlocks only after real reading time;
  an optional **reading guide** lights up each word at 100 to 200 words a minute).
- **Today's Mission**: 3 games a day (a reading game, a Brain Gym game and one more). All 3 give +3 bonus
  stars and grow a 🔥 streak of days in a row.
- **Brain Gym**: **Stop & Go** (tap the stars, freeze for stop signs: self-control), **Memory Lights**
  (copy a growing pattern: working memory), **Find It** (spot the different picture: focused looking).
- **Calm & Focus**: **Calm Breath** (one minute of box breathing with a bubble) and **Focus Timer**
  (5 to 25 minute homework sprints, each followed by a movement break).

These are practice games, not a treatment for attention difficulties. Levels and questions are in
`quest/jump.js`, reading games and their content in `quest/reading.js`, everything else in `quest/quest.js`.

## Dash Robot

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
The content in `dash/data.js` is generated from the Python Dash project (`D:\DASH ROBOT`).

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

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Home screen: the list of games |
| `shared/home.js` | The games list (`HOME_GAMES`), breadcrumbs (`renderCrumbs`) and service worker set-up |
| `shared/app.css`, `shared/crumbs.css` | Look of the Home and Dash pages; the breadcrumb bar (used by every page) |
| `town/index.html`, `town/style.css`, `town/game.js` | Pocket Town: page, rooms and UI, and all its art, physics, sound and saving |
| `dash/index.html`, `dash/dash.css`, `dash/dash.js` | Dash Robot: page, styles, and Bluetooth, moves, songs, speech and sections |
| `dash/data.js` | Dash content: dances, sight words and sound names |
| `shared/musicbox.js` | Kids' songs and the music box that plays them (Dash and Baby Learn) |
| `baby/index.html`, `baby/baby.css`, `baby/baby.js`, `baby/cards.js` | Baby Learn: page, styles, logic and card content |
| `quest/index.html`, `quest/quest.css`, `quest/quest.js`, `quest/jump.js`, `quest/reading.js` | Star Quest: page, styles, menu and mini-games, the Jump Quest platformer, and the reading games |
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
3. The app is published at `https://<user>.github.io/Home_game/` (Pocket Town at `.../town/`, Dash at `.../dash/`).

On a phone or tablet, open that address and choose **Add to Home Screen** (Safari) or **Install** (Chrome or Edge).

## Releasing an update

Change `CACHE` in `sw.js` (for example `pocket-town-v2`) whenever you change any file, and list new files in `ASSETS`. Otherwise players who installed the app may keep seeing the old version.
