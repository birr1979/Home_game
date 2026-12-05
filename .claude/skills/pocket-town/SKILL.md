---
name: pocket-town
description: How to change, test and publish Home Games, the kids' PWA in this repo - the Home hub with one page per kid (Amen - Baby Learn, Dash Robot; Maki - Star Quest, Pocket Town; Nati - Football Club, Tech Lab), breadcrumbs, the shared no-guessing question box, coding puzzles and the Arena app frame. Covers adding games, characters, items, furniture, tap actions, how-to steps, sound effects and music, Dash content, fixing bugs, and deploying to GitHub Pages. Use for any work on this repo.
---

# Home Games (Pocket Town, Dash Robot, ...)

The app opens on a **Home hub** (`index.html`, "Who is playing?") with one tile per kid. Each kid has a folder
with an `index.html` listing their apps, and each app lives in a folder inside it. Every page shows a
**breadcrumb bar** (🏠 Home › 👶 Amen › 🤖 Dash Robot › 🔤 Sight Words) so kids can always get back.

| Kid | Apps |
| --- | --- |
| `amen/` (baby) | `baby/` Baby Learn, `dash/` Dash Robot |
| `maki/` (big sister) | `quest/` Star Quest, `town/` Pocket Town |
| `nati/` (oldest, loves football and tech) | `football/` Football Club, `tech/` Tech Lab |

- **Privacy:** the user asked for the kids' **first names** on the site (2026-12-03). Never add ages, surnames, school or club/academy names, photos or anything else that identifies them.
- `shared/home.js`: `KIDS = [{id, name, icon, color, blurb, apps: [{id, title, blurb, href, icon, color}]}]`, `renderTiles(el, items, attr)` (sets `data-kid` / `data-app`), `renderCrumbs(el, [{icon, label, href?}, ...])` (last crumb = current page), `registerServiceWorker(path, scope)`.
- `shared/crumbs.css` is used by every page; `shared/app.css` is the look of the hub, kid pages and Dash (Pocket Town keeps its own `maki/town/style.css`).
- **Add an app:** new folder inside the kid's folder with `index.html` (copy `amen/dash/index.html`'s head and header, or a Nati app for an Arena app), an entry in that kid's `apps`, its files in `sw.js` `ASSETS`, bump `CACHE`, and a test.
- Paths: app pages use `../../` for `shared/`, `icons/` and the manifest, and register the root service worker with `registerServiceWorker('../../sw.js', '../../')` (Pocket Town does the same in `maki/town/game.js`). Kid pages use `../`.
- `baby/ dash/ quest/ town/` hold only redirect stubs (`location.replace('../<kid>/<app>/' + location.hash)`) for old bookmarks and installs. Keep them.

## No guessing (`shared/ask.js`): the rule for every question

The user's kids tap through choices until one works, so every question goes through `Ask.mount(el, {next, onRight({firstTry, swaps}), sfx, dark})`:
- `next()` returns `{q, a, c?}`. **No `c` = typed answer** on a number pad (use this for every number answer). With `c` (choices, any order), the buttons stay disabled for `min(3000, 900 + q.length * 22)` ms with a "Read it first" bar.
- One wrong answer: "Not quite". **Two wrong: "🙅 No guessing!"**, then after 2.2 s a **new question** from `next()`; it can't earn first-try credit.
- Stars should count `firstTry` answers only. Games that don't use Ask (Fill the Gap, Spelling Bee, Binary build, Secret Codes, Logic Gates) copy the same two-strikes-and-swap rule.
- Test hook: the mounted element gets class `.ask` and `el.__ask = {answer, typed}`. `scripts/ask-helper.cjs` has `answer(page, rootSel)`, `wrong(...)`, `info(...)`.
- Landscape phones (`max-height: 500px`): typed questions show the pad to the right of the question.

## Coding puzzles (`shared/coder.js`)

`Coder.mount(root, {theme: 'robot'|'striker', levels, store, sfx, award, prefix})`. Commands `F` (forward), `L`/`R` (turn), `K` (kick, striker only), `x2`/`x3` (repeat the next command); max 30. Levels are `{name, dir, grid: [rows], tip?}` with `P` start, `#` block/defender, `*` star (robot) or `G` goal (striker), `o` ball start. `Coder.par(level, theme)` is the BFS minimum steps (3 stars at par, 2 at par + 3). `ROBOT_LEVELS` (8, Maki's Star Quest "Code" group) and `STRIKER_LEVELS` (9, Nati's Tech Lab). Turns must push animation frames. Keep levels ordered by par.

## Baby Learn (`amen/baby/`)

Flash cards for the user's baby. First name only on the site (see Privacy).
- `cards.js`: content. Each card is `{e | svg, w, s, bg?, fg?, n?, big?, quiet?}`. `CATEGORIES` holds the menu tiles; `kind` is `party`, `songs` or `mix`, and anything else is flash cards.
- `baby.js` has the launch screen (logo letters, floating pictures, tiles), `open`/`close` of the full-screen `#stage`, `show()` for a card (chime + `speechSynthesis`), the tap party, and lullabies (`MusicBox.renderSong` on an `<audio>` element).
- Input rules: a tap anywhere goes next, with a 650 ms guard against fast double taps. Swiping goes back or forward. Leaving needs a 900 ms hold on `#back`. Esc and the arrow keys work for grown-ups. Hash routes `#animals` etc. drive everything.
- `kind: 'peek'` (Peekaboo, `ANIMALS` shuffled): `show()` covers the picture with hands (`.peek-cover` inside `.pic`), the first tap calls `reveal()` ("Peekaboo! …"), the next goes on.
- Each category tap requests full screen and a wake lock where available (not on iPhone Safari, where Add to Home Screen gives full screen).
- Keep cards big, bright and short. Only use emoji that render on both Windows and iPhone (Emoji 12 or older).

## Star Quest (`maki/quest/`)

Games for the user's daughter (about grade 4; likes platformers; working on attention). First name only on the site (see Privacy). Jump Quest is an **original** game (sister heroes Ruby and Jade, blobs, gems, gates). Never copy Mario/Luigi or any other existing game's characters, art, music or levels. Always describe the attention games as practice, not treatment.
- `quest.js`: `store` (localStorage keys prefixed `quest-`), Web Audio `SFX`, `award(n, why)` (stars, today's count, toast, `BADGES`), `GAMES` (menu tiles in groups Adventure / Reading / Brain Gym / Code / Calm & Focus), hash routes `#jump #stopgo #memory #findit #breathe #timer #robot` plus the reading games. Each `start(view)` returns a cleanup function. `fitTop()` sets `--top` so the game fills the screen under a top bar that wraps.
- `jump.js`: `JumpQuest.{mount, LEVELS, QUIZ}`. Gates use `Ask.mount(.jq-ask, {dark: true})`; `QUIZ.add`/`QUIZ.times` are typed, `QUIZ.words` is `QBank.words()`. Tiles are 48 px, 11 rows (land on rows 9 and 10). A level spec has `land` ranges, `blocks [x, row, n]`, `gems [x, row, n]`, `enemies`, `gates` (rows 5 to 8, opened by a right answer), `springs` (row 8), `checkpoint` and `goal`. Rules (checked by the test's bot): gaps of 3 tiles or fewer, every enemy/gate/spring/checkpoint on land, no block within 6 tiles before a gate, no spring within 7 tiles before a gate or under a block, and not too many hazards close together.
- `maths.js`: `Maths.create(helpers)` returns `#times` (group 'Maths'): table picker (`times-<n>` = 0-3 stars, 3 = mastered; `times-mixbest`), Times Grid, Learn (dots + skip count + `TIPS[n]`), Practise ladder (in order; after a No-guessing swap it jumps to another open fact), Challenge (10 typed facts with turn-around and missing-number forms). Debug hook `window.__times`.
- `reading.js`: `Reading.create(helpers)` returns the 5 Reading-group games (`#flash #truesilly #gap #spell #story`); content arrays `LOOKALIKES`, `TRUE`, `SILLY`, `GAPS`, `STORIES`, `SPELL` (`[word, sentence with ___]`) are exported for tests. Spelling Bee hook: `.sb-card.__sb.word` (keys are flex items so the keyboard always fits the card); 🔤 mixed-up letters is the no-sound fallback and costs the star. In every multiple-choice item the **first option is right** (games shuffle). Content is original, grade-4 level, US spelling in stories; keep stories ~100 to 130 words with 3 questions (detail, inference/main idea, vocabulary). Story Time's "done" button stays locked until 400 words/minute was possible, so skimming can't earn stars.
- `shared/questions.js` (`QBank`): `SAME`, `OPPOSITE`, `SOUNDALIKE` (first option right), `words()` (choices), `maths()` (typed grade-4 add/sub, times, division, word problems), `maki()` (a mix; used by Pocket Town's locks).
- Daily Mission (`quest.js`): `missionGames()` picks 3 ids from today's local date (Reading, Brain Gym, extra); `award()` calls `missionDone(currentGame)`; storage `quest-mission` and `quest-streak`. Story Time's reading guide speed is `quest-pace`.
- Test hook: `#view.__jq` (`state`: menu/play/ask/done, `player`, `level`, `stats`, `start(i)`, `finish()`). `.jq-panel[hidden]` needs `display:none` because the panel sets `display:flex`.

## Nati's apps (`nati/`): Football Club and Tech Lab

For the user's oldest son (loves football, knows the players, plays at a football academy, loves technology). **Never name his academy or club on the site.**
- Both apps use `shared/arena.js`: `Arena.start({prefix: 'nati', kid, app, logo, groups, badges, intro, games(h)})`; `h = {el, store, sfx, tone, speak, award, toast, rand, shuffle, pick, quizRound}`. `quizRound(view, {title, intro, count, next, label, starsFor, bestKey})` runs a round of Ask questions. Stars are shared (`nati-stars`). Test hook `window.__arena = {award, stars, GAMES, store}`.
- `nati/natibank.js` (`NatiBank`): `FOOTBALL` topics (Rules, World Cup, Players, Clubs & Leagues, FC Positions) with **only stable facts** (no current transfers, standings or "who plays for X now"), `football(topic?)`, `tech()` (choices), `maths()` (typed grade 5-6 manager maths). First option is right; Ask shuffles.
- `football/football.js`: `playMatch(box, {stage, me, short, them, p, chances, knockout, later, hold}, done)` is the shared match engine. `#world` (World Cup: `NATIONS` [flag, name, strength], group of 4 with 4 chances a match and simulated other games, top 2 → `KO` quarter/semi/final with 5 chances; `wc-titles`), `#cup` (Cup Run: `CRESTS`, original `RIVALS` names only, `ROUNDS` with the rival's goal chance per attack; 6 Ask chances a match, first try = goal, `swaps` = counter-attack; draw → sudden-death penalties; `cup-trophies`), `#penalty` (Ask question first → aim speed 0.45 if first try; `.pk-tap` twice; keeper reads the shot 34%; defend with `.pk-dives button[data-z]`; 5 each then sudden death), `#brain` (10), `#manager` (8 typed), `#reflex` (`.rx-zone[data-z]`, red fakes).
- `tech/tech.js`: `#code` (Coder striker), `#typing` (Typing Trainer: `LESSONS` with `words` or `lines` and a wpm `target`; `FINGER` colours; wrong key = error, no advance; 3 ⭐ = 95% + target wpm; 2 ⭐ unlocks the next lesson; `type-<id>` = {stars, wpm}; hooks `window.__ty.cur()` / `.last`), `#logic` (`gen(n, depth)` makes a random AND/OR/NOT circuit where every gate matters and at most half the switch settings light it; hook `.game-card.__lg = {g, n, evalG}`), `#binary` (odd rounds build with `.bn-card`, even rounds read via Ask), `#cipher` (Caesar, shifts 1-5, `.cp-in`, `.cp-check`), `#quiz` (10 tech questions).
- Look: `body.arena` green theme in `shared/arena.css` (copied from Star Quest's menu styles), game styles in `nati/nati.css`.

## Dash Robot (`amen/dash/`)

Plays with a Wonder Workshop Dash over **Web Bluetooth** (Chrome/Edge on Windows, Mac, ChromeOS, Android; never iPhone/iPad Safari).
Ported from the user's Python project `D:\DASH ROBOT` (bleak + morseapi protocol), which works on the real robot.

- `dash.js`: Bluetooth (`SERVICE af237777-...`, command characteristic `af230002-...`, `soundPayload`, `movePayload`, a write queue), `start()`/`stopAll()` runs (one at a time; STOP aborts waits and timers), `MOVES` (same as Python `moves.py`), songs (`parseNotes`, `renderSong` to a WAV on an `<audio>` element, `songDance`), speech (`speechSynthesis`), `perform()` (absolute clock so the dance stays in time with the song), sections with hash routes `#dances #songs #words #sounds #moves`.
- `data.js` is **generated** from the Python project (dances JSON with `baby: true`, sound lists, sight words). The songs (`SONGS`) and the music box (`MusicBox.parseNotes/songBeats/renderSong`) live in `shared/musicbox.js`, shared with Baby Learn. Change content there and regenerate, or edit `data.js` directly and say so.
- Rules from the family: the bright white **eye light always stays off** (`setBrightness(x, 0)`), lights stay soft (slider 5-60%), every travelling move returns to its start (within ~50 cm). Dash's speaker only plays its built-in sounds and 10 Wonder-app recordings (`VOICE0`-`VOICE9`); songs and words play from the device.
- Without a robot everything except Dash's sounds still works, and the mini Dash in the bottom bar mirrors lights and head.

# Pocket Town (`maki/town/`)

A pretend-play sandbox for young kids (the same genre as Toca Boca, with all-original content).
There are five rooms side by side: a bedroom, a kitchen, a garden, a bathroom and a market. Friends and things can be
dragged around, fed, dressed up and put to bed, and tapping furniture makes surprises pop out.
It is plain HTML, CSS and JS with no build step and no dependencies, installable and offline-ready.

- Live: https://birr1979.github.io/Home_game/ (the path is **case-sensitive**: `home_game` gives a 404)
- Repo: `git@github.com:birr1979/Home_game.git`, branch `main`. Every push deploys to GitHub Pages.

## Ground rules

- **Original content only.** The game is "like Toca Boca" in genre, never in characters, art, names or levels. Draw new things as inline SVG in the house style: flat pastel shapes, round friendly faces, no outlines on characters.
- **Music must be public-domain compositions**, synthesised in code. Never add recordings, audio files or modern songs.
- **Keep it vanilla.** No frameworks, bundlers, npm dependencies, external fonts or CDNs. The service worker only caches same-origin files, so anything external breaks offline play.
- **The audience is small kids.** Words stay short, tap targets stay at least 44px, and there are no links out, ads, sign-ins or data collection. Everything is saved in `localStorage` on the device.

## Map of the code

| File | What's in it |
| --- | --- |
| `town/index.html` | Page shell: `#stage > #world` (game), `#ui` buttons (incl. 🏠 `#home` link), `#intro` title screen with the breadcrumb, `#howto` guide dialog, `#rotate` tip |
| `town/style.css` | Rooms, entity animations (`dragging`, `land`, `pop`, `hop`, `chomp`, `sleep`), night shades, UI, intro and guide (with a short-landscape layout) |
| `town/game.js` | Everything else, in one IIFE (see order below) |
| `sw.js` | Service worker: network-first, falls back to cache offline. **`CACHE` must be bumped on every release.** |
| `manifest.webmanifest`, `icons/` | Install metadata. The icons were drawn with System.Drawing (PowerShell) |
| `.github/workflows/pages.yml` | Separate build and deploy jobs (see Publish) |
| `qr-code.png/svg` | QR code for the live URL (not committed unless the user asks) |

`town/game.js` sections, in order:
1. constants
2. **ART**: `PEOPLE`/`personSVG`, cat, `item(...)` registry, then the `FOODS`/`BAKES`/`HATS`/`TOYS` spawn lists
3. **FURN** (furniture and decoration)
4. state
5. **sound**: `audio()` unlock, `tone()`, `sfx`, then music `PIECES`, `renderMusic()`, `startMusic`/`stopMusic`
6. `buildWorld`
7. entities and physics (`makeEnt`, `settle`, `fall`, `follow`, `tryInteract`)
8. `ACTIONS` (furniture taps)
9. camera
10. input
11. `tick` loop
12. save/load and `setupDefault`
13. UI buttons
14. intro and **STEPS** (the how-to guide)
15. start-up and service worker registration

## Core concepts

- **Room locks** (asked for by the user so Maki answers questions): `LOCK_KEY 'pocket-town-locks'` = `{date, upTo}` (local `y-m-d` without zero padding; a new day resets to 0 = bedroom only). `goRoom(i)` past `upTo` calls `askToOpen(upTo + 1)`, which mounts Ask with `QBank.maki` in `#lockbox .lock-ask`; a right answer raises `upTo` and goes there. `clampCam` stops the camera at the last open room, every locked room has a full-room `.room-lock` cover (tap = ask), and `.dot.locked` shows a lock. Test hook `window.__town = {locks, askToOpen, currentRoom}`. Tests that need every room set `localStorage['pocket-town-locks'] = {date: today, upTo: 5}` in an init script.

- **World**: 5000 × 700 units, with room *i* at x = i·1000 (0 bedroom, 1 kitchen, 2 garden, 3 bathroom, 4 market).
- **School and money**: room 5 has the `abc` and `fidel` chalkboards (`boardSVG`, letters are `.ltr` text; Amharic uses `ETHIOPIC_FONT`, system fonts only) and three desks. Tapping a board lights a random letter and `say()`s it with the device's built-in `speechSynthesis` voice (respects mute). Amharic uses an `am` voice if the device has one, otherwise the English-spelled sound from `FIDEL_SAY` ("luh", "shuh"…). While the school is on screen (`currentRoom() === 5`) a 1-second timer adds $1 to `money`, shown in `#money`. Each `MARKET_KINDS` item has a random price of $1–9 in `prices` (shown on `#priceboard`, re-rolled on reset). `checkout()` charges the price; without enough money the item hops back off the scanner. `money` and `prices` are saved.
- **Wardrobe**: tapping it toggles `.opened` (the `.ldoor`/`.rdoor` groups fold back) and shows the `.closet` elements: three hangers (`hook0..2`, garments in `hooks`, drawn by `garmentSVG`) and four hat spots (`hat0..3`, kinds in `hatSlots`, `null` = empty). Tapping a hat spot swaps hats with `nearestFriend()`: their head item goes on the shelf and the shelf's hat goes on their head (saved as `hats`). Tapping a hanger swaps outfits with `nearestFriend()` (the closest kid in the bedroom): `e.outfit = {type: 'shirt'|'dress', color, pattern: 'plain'|'dots'|'stripes'|'heart'}`, redrawn by `dressChar`. Outfits save as `o` on each entity, hangers as `hooks`.
- **Limited supplies**: `STOCK` (fridge 6, oven 4, sink 4) caps what those spawners give; `take(k)` uses one up, and at 0 the `.badge` turns into a red 🛒 and the tap only plays `sfx.empty`. Market shelves (`action: 'shop'`, lists in `MARKET`) are unlimited. Dropping an item on the checkout's `'scan'` surface calls `checkout(e)`: `restocks(kind)` maps it to a supply (`flour` gives oven +3, foods fridge +1, bakes oven +1, bath things sink +1), and the item goes in the bag. Toy box, wardrobe, tree and bush stay unlimited. `stock` is saved in the save file. Adding a room means: `W`, `#world` width in CSS, an entry in `rooms`, a `.room-N` style, a dot button, a lamp in `applyRooms`, and the smoke test's viewport width. The view scales to the screen height (portrait uses a smaller scale).
- **Entity position = bottom-centre** `(x, y)`. The walkable floor is the band `FLOOR_MIN..FLOOR_MAX` (565–685); y gives depth.
- **Surfaces** are `{x1, x2, top, tag?}` in world coordinates. Dropped things fall onto the highest surface below them, or to the floor. A surface tagged `'bed'` puts characters to sleep.
- **Z-order** = `y * 2` (characters below items at the same y). Attached items sit at the parent's z + 1, and anything being dragged goes on top. Night shades are `z-index: 60000`.
- **Slots** on characters are offsets from bottom-centre: `head`, `mouth`, `hand`.
  - Dropping food near the mouth eats it.
  - Dropping a `wear` item near the head puts it on, sunk by `wear` units.
  - Dropping anything near the hand makes the character hold it.
- **Item cap**: `MAX_ITEMS` (45). The oldest loose item disappears when a spawn goes over the cap.
- **Save**: `localStorage['pocket-town-save-v1']` holds `{v:1, dark, cam, ents:[{id,k,x,y,a,s,t}]}`. Unknown kinds are skipped on load. If you rename or remove a kind, or change the save shape, bump the key (or migrate) so old saves don't break.
- **Bath**: the tub's surface is tagged `'bath'` (top `BATH_TOP`). Friends stand in it behind the tub-front deco (`z: 1050`, a fixed z-index for decorations); items float at `FLOAT_Y` in front of it (z 1060). Bathing friends make `.bubble` elements now and then; tapping a bubble pops it (checked first in `pointerdown`).
- **Default town** (`setupDefault`): ids 1 pip, 2 juno (asleep in bed), 3 cat, 4 teddy, 5 book, 6 ball, 7 mo, 8 apple, 9 milk, 10 cookie, 11 bo, 12 duck (floating in the bath), 13 crown (on Pip's head), 14 soap (on the sink), then `addNewFriends()`: 15 rafi, 16 teo, 17 lila + 18 tiara, 19 nell + 20 flowercrown, 21 suri + 22 tiara, then `addCashier()`: 23 gus (behind the market counter at `GUS_SPOT`, beside the register; the counter's front deco has `z: 1140`). Gus's ART has `fixed: true`: he only hops when touched and can't be dragged, and `load()` puts him back at `GUS_SPOT`. Saves without the `friends2` / `market` flags get `addNewFriends()` / `addCashier()` on load. Princesses are `PEOPLE` entries with `dress`/`trim` (plus optional `dots`/`sash`) instead of `shirt`/`pants`; hair styles now include `spiky` and `long`. The smoke test relies on these, so update it if you change them.

## Recipes

**Add an item.** Call `item('kind', w, h, \`<svg body>\`, props)` next to the others:
- The drawing uses `viewBox 0 0 w h`, and its bottom edge should touch `h` so it sits on surfaces.
- `props` is `{ food: true }` for edible things or `{ wear: N }` for hats, where N is how far it sinks onto the head (6–16).
- To make it appear, add it to a spawn list (`FOODS`, `BAKES`, `HATS`, `TOYS`) or place it in `setupDefault`.

**Add a character.**
- For a kid, add an entry to `PEOPLE` (`skin`, `hair`, `style`, `shirt`, `pants`). The style is `tuft`, `curly`, `pigtails` or `bun`. It becomes `kid-<name>` with standard slots.
- For any other shape, add an `ART` entry with `char: true` and its own `slots`. Include the `.eyes` group plus the `.m-smile` and `.m-open` mouth parts, or blinking, the carried "o" mouth and chomping won't work.
- Add the character to `setupDefault`, and to the intro row (`#introFriends`) if it's a main friend.

**Add furniture or decoration.** Add an entry to `FURN`:
```js
{ room, id, x, y, w, h, svg, action?, surfaces?: [{x1, x2, top, tag?}] }
```
- `x`/`y` is the **top-left** in world coordinates.
- Use `deco: true` for things that can't be tapped. Add `cls: 'cloud'` for drifting clouds.

**Add a tap action.** Add a function to `ACTIONS` and set `action: 'name'` on the furniture.
- Use `spawn(kind, x, y, vx, vy)` to toss things out (negative `vy` throws them up).
- Use `bump(f.el, 'open', ms)` for door or lid animations (`.door` and `.lid` classes in the SVG), plus a sound from `sfx`.
- Light switches use `toggleDark(room)`.

**Add a how-to step.** Add `{ art: [...tokens], title, text }` to `STEPS`.
- A token is an `ART` kind (drawn as a picture), one of `➜ ‹ › ↺` (drawn as a purple symbol), or an emoji.
- Rows shrink to fit by themselves (`fitRow`).
- Keep the text to one or two short sentences for kids.

**Add a sound effect.** Add it to `sfx` using `tone(freq, dur, type, vol, slideTo, delay)`, and keep volumes at or below about 0.16.

**Add or change music.** Edit `PIECES`:
- Each piece is `{ bpm, melody: seq('C5:1 D5:.5 -:1 ...'), bass: seq(...) }`. Notes are `Name[#|b]Octave:beats`, and `-` is a rest.
- Only use public-domain compositions.
- The melody and the bass **must add up to the same number of beats**. Check with:
  ```sh
  node -e "const s=require('fs').readFileSync('game.js','utf8');const seq=t=>t.trim().split(/\s+/).map(x=>{const[n,d]=x.split(':');return[n,+d]});const twice=t=>t+' '+t;const P=eval(s.slice(s.indexOf('const PIECES = [')+15,s.indexOf('];',s.indexOf('const PIECES = ['))+1));const b=a=>a.reduce((x,[,d])=>x+d,0);P.forEach((p,i)=>console.log(i,b(p.melody),b(p.bass)))"
  ```
- The whole playlist is rendered once into a WAV (about 2 minutes, 5 MB), so keep the total short.

## Test

Run these before every push.

1. **Syntax**: `for f in sw.js shared/*.js amen/*/*.js maki/*/*.js nati/*.js nati/*/*.js; do node --check $f || break; done`
2. **Smoke test** with Playwright. It drives the installed Microsoft Edge, or falls back to Chromium. Install Playwright in a scratch folder, *not* in the repo:
   ```sh
   cd <scratchpad> && npm init -y >/dev/null && npm install --silent playwright@1.50.1
   NODE_PATH="$PWD/node_modules" node <repo>/.claude/skills/pocket-town/scripts/smoke-test.cjs "http://127.0.0.1:8765/maki/town/"
   NODE_PATH="$PWD/node_modules" node <repo>/.claude/skills/pocket-town/scripts/hub-dash-test.cjs "http://127.0.0.1:8765/" [screenshot-dir]
   NODE_PATH="$PWD/node_modules" node <repo>/.claude/skills/pocket-town/scripts/baby-test.cjs "http://127.0.0.1:8765/" [screenshot-dir]
   NODE_PATH="$PWD/node_modules" node <repo>/.claude/skills/pocket-town/scripts/quest-test.cjs "http://127.0.0.1:8765/" [screenshot-dir]
   NODE_PATH="$PWD/node_modules" node <repo>/.claude/skills/pocket-town/scripts/nati-test.cjs "http://127.0.0.1:8765/" [screenshot-dir]
   ```
   Serve the repo first (`python -m http.server 8765 --bind 127.0.0.1`). `hub-dash-test.cjs` checks the hub, breadcrumbs,
   every Dash section, and the exact Bluetooth bytes Dash receives, using a pretend Dash (fake `navigator.bluetooth`).
   `quest-test.cjs` has a bot that plays all five Jump Quest worlds (takes about 2 minutes) and answers gates through `__ask`; if it gets stuck, the level is probably too hard for a child too. `smoke-test.cjs` also checks the room locks and the two-wrong-answers swap; `nati-test.cjs` covers every Football Club and Tech Lab game. Totals at v25: hub-dash 28, baby 39, quest 102, nati 71, smoke 33, apps 48.

**Players** (`shared/home.js`, runs first on every page): patches `Storage.prototype.getItem/setItem/removeItem` so every key is stored as `p:<player>:<key>`; keys starting `hg-` are global (`hg-player`, `hg-pins`, `hg-limit-min`, `hg-songs`, `hg-watched`, `hg-migrated`). Pages other than Home redirect to `?pick` with no player. Grown-up = no PlayTime limits. Tests must set `hg-player` in an init script; an init script that pre-seeds data must write `p:<player>:<key>` and `hg-migrated` itself (it runs before the patch). New apps: `maki/books/` (Arena, prefix `maki-books`, `BOOKS` with `level`, `pages` [[art, text]], `q`), `maki/music/` (Arena, prefix `maki-music`, `SONGS`, `MusicStore`, YouTube IFrame API with `host` youtube-nocookie, `.mu-cover`, closes at duration − 0.8 s; `cfg.menuExtra` shows the grown-up song manager), `nati/school/` (Arena, prefix `nati`, `SchoolBank.math(g)/science(g)/words/futbol/phrases/number/listen`, `speakEs`). `apps-test.cjs` covers them with a fake `window.YT`.

**PlayTime** (`shared/home.js`): `PlayTime.track(key, name, onLock)`, `locked/left/used/label(key)`, `lockScreen(name, back)`. Keys `maki:<game>`, `nati:<game>`, `maki:town`. Store `playtime` = {date, used:{key: seconds}}; override limit with `playtime-limit` (seconds) in tests. **Challenges** (`shared/arena.js`): `cfg.appId` + `cfg.challenges` [{id, game, icon, text, test(e)}]; `award()` reports `{type:'stars', n}`, games call `report(type, data)` (`match`, `wcgroup`, `typing`). Store `nati-chal-<appId>` = {date, ids, done}; tests set `ids: []` to switch them off.
   Pass the live URL instead to test the deployed site. Any `FAIL` line, or any page error, makes it exit with code 1.
3. **Screenshots** for any visual or layout change. Check at least iPhone 13 portrait and landscape (`devices['iPhone 13']`, `devices['iPhone 13 landscape']`) and 1280×720, then **look at the images**. Past layout bugs only showed up this way: a too-wide intro row in portrait, and step pictures cut off in landscape.

Testing gotchas:
- **Playwright's WebKit on Windows has no Web Audio.** Use it only to check that iPhone-style rendering has no errors, and test sound in Edge.
- The Play button pulses, so Playwright calls it "not stable". Use `{ force: true }` or `page.click`.
- Headless `--virtual-time-budget` doesn't run `requestAnimationFrame`, so the game loop never ticks. Use Playwright instead.
- A fresh browser context has empty `localStorage`, so the default town is used.

## Publish

1. Bump `CACHE` in `sw.js` (`home-games-vN` → `vN+1`; v22 on 2026-12-03). Otherwise installed copies keep old files.
2. Commit. Author identity is set repo-locally to `birr1979 <birr1979@users.noreply.github.com>`. End messages with the Co-Authored-By line from the session's attribution instructions.
3. `git push origin HEAD:main` (HTTPS push works; `gh` is **not** signed in).
4. Wait for the Pages run and check the live site:
   ```sh
   H=$(git rev-parse HEAD); until R=$(curl -s "https://api.github.com/repos/birr1979/Home_game/actions/runs?per_page=1"); echo "$R" | grep -q "\"head_sha\": \"$H" && echo "$R" | grep -m1 '"status"' | grep -q completed; do sleep 8; done; echo "$R" | grep -m1 '"conclusion"'
   curl -s "https://birr1979.github.io/Home_game/sw.js?x=$RANDOM" | grep "CACHE ="
   ```
   Run this with a long timeout (5–7 min). Then run the smoke test against the live URL.
5. If the run fails, read the annotations:
   ```sh
   curl -s https://api.github.com/repos/birr1979/Home_game/check-runs/<job-id>/annotations
   ```
   "No artifacts named github-pages" is a transient GitHub problem, so push an empty commit to retry. Full logs need admin rights, which we don't have without `gh`.

## iPhone lessons (don't regress these)

- **Music has to play through an `<audio>` element.** Scheduling notes live with Web Audio was silent on iPhone even though tap sounds worked. So `renderMusic()` renders the playlist with `OfflineAudioContext` into a WAV blob and loops it on `new Audio(url)`.
- **Audio only unlocks on a tap.** `audio()` runs on `pointerdown`, `touchend` and `click`, and the Play button counts as that tap.
- **Silent switch:** `keepPlaybackSession()` sets `navigator.audioSession.type = 'playback'` on iOS 17+, or loops a silent `<audio>` on older iOS.
- **The context can be "interrupted"** after calls or app switches: `audio()` resumes it from any non-running state.
- **Updates:** the service worker is network-first, and the page reloads once on `controllerchange`. Tell users to close and reopen the app (sometimes twice) after a release.
- **Case-sensitive URL:** if a user reports a 404, check the capital `H` in `/Home_game/` first.
