// Generated from the Python Dash project (D:\DASH ROBOT). Content only, no logic.
'use strict';
const COLORS = {"red": [1.0, 0.0, 0.0], "orange": [1.0, 0.5, 0.0], "yellow": [1.0, 1.0, 0.0], "green": [0.0, 1.0, 0.0], "cyan": [0.0, 1.0, 1.0], "blue": [0.0, 0.0, 1.0], "purple": [0.6, 0.0, 1.0], "pink": [1.0, 0.3, 0.7], "off": [0.0, 0.0, 0.0]};
const DANCES = [
  {"key": "amen_party", "name": "Amen Party", "description": "Giggles, wheee, spins and circles", "bpm": 90, "brightness": 0.25, "eye_brightness": 0, "steps": [
    {"move": "hello_wave", "color": "blue", "sound": "HELLOECHO", "beats": 4, "lyric": "Hellooo!"},
    {"move": "still", "color": "purple", "sound": "VOICE0", "beats": 4, "lyric": "My recording 1 (Amen!)"},
    {"move": "shimmy", "sound": "EXCITED_01", "beats": 4, "lyric": "Wheee!"},
    {"move": "circle_walk", "sound": "GIGGLE_03", "sound_at": 4, "beats": 8, "lyric": "circle + giggle"},
    {"move": "peekaboo", "sound": "V7GIGGLEI6", "sound_at": 2, "beats": 4, "lyric": "peekaboo!"},
    {"move": "forward_back", "sound": "DASH_WOW_3", "sound_at": 2, "beats": 4, "lyric": "Wow!"},
    {"move": "diamond", "sound": "TAH_DAH_01", "sound_at": 6, "beats": 8, "lyric": "diamond... tah dah!"},
    {"move": "happy_spin", "sound": "YIPPEE", "beats": 4, "lyric": "Yippee!"},
    {"move": "big_circle", "sound": "WHEEYEEYEE", "beats": 12, "lyric": "big circle, whee yee yee!"},
    {"move": "square_dance", "sound": "YAHOO_02", "sound_at": 6, "beats": 8, "lyric": "square... yahoo!"},
    {"move": "sway", "color": "blue", "sound": "HAPPYLAUGH", "beats": 4, "lyric": "laugh"},
    {"move": "bow", "color": "pink", "sound": "BLOW_KISS", "sound_at": 2, "beats": 4, "lyric": "blow a kiss"},
    {"move": "still", "color": "purple", "sound": "AREAWESOME", "beats": 4, "lyric": "You are awesome!"}
  ]},
  {"key": "animal_parade", "name": "Animal Parade", "description": "Moo, quack, neigh... each animal has its own move", "bpm": 90, "brightness": 0.25, "eye_brightness": 0, "steps": [
    {"move": "hello_wave", "color": "green", "sound": "HOWDY", "beats": 4, "lyric": "Howdy doo!"},
    {"move": "head_bob", "color": "yellow", "sound": "COW_MOO11A", "beats": 4, "lyric": "Cow: nod nod"},
    {"move": "waddle", "color": "yellow", "sound": "DUCK_QUACK", "beats": 8, "lyric": "Duck: waddle"},
    {"move": "gallop", "color": "orange", "sound": "HORSEWHIN3", "beats": 6, "lyric": "Horse: gallop"},
    {"move": "shake_head", "color": "pink", "sound": "PIGSNORT_2", "beats": 4, "lyric": "Pig: silly shake"},
    {"move": "trunk_swing", "color": "blue", "sound": "ELEPHANT_0", "beats": 4, "lyric": "Elephant: trunk swing"},
    {"move": "peekaboo", "color": "purple", "sound": "FX_CAT_01", "sound_at": 2, "beats": 4, "lyric": "Cat: peekaboo"},
    {"move": "shimmy", "color": "cyan", "sound": "FX_DOG_02", "beats": 4, "lyric": "Dog: wiggle"},
    {"move": "look_up", "color": "orange", "sound": "ROOSTER_01", "beats": 4, "lyric": "Rooster: look up"},
    {"move": "forward_back", "color": "green", "sound": "FX_03_GOAT", "beats": 4, "lyric": "Goat: back and forth"},
    {"move": "circle_walk", "sound": "GOBBLE_001", "beats": 8, "lyric": "Turkey: circle"},
    {"move": "bow", "color": "pink", "sound": "HAPPYLAUGH", "beats": 4, "lyric": "laugh and bow"}
  ]},
  {"key": "choo_choo", "name": "Choo Choo Ride", "description": "Train, car horn, tugboat and helicopter", "bpm": 90, "brightness": 0.25, "eye_brightness": 0, "steps": [
    {"move": "hello_wave", "color": "cyan", "sound": "LETS_GO", "beats": 4, "lyric": "Let's go!"},
    {"move": "choo_choo", "sound": "TRAIN_WHIS", "beats": 8, "lyric": "Train: choo choo"},
    {"move": "circle_walk", "sound": "HAPPY_HONK", "beats": 8, "lyric": "Car: beep beep"},
    {"move": "forward_back", "color": "orange", "sound": "VROOM", "beats": 4, "lyric": "Vroom vroom"},
    {"move": "big_circle", "sound": "HELICOPTER", "beats": 12, "lyric": "Helicopter: big circle"},
    {"move": "choo_choo", "sound": "TUGBOAT_01", "beats": 8, "lyric": "Tugboat"},
    {"move": "happy_spin", "sound": "TAH_DAH_01", "sound_at": 2, "beats": 4, "lyric": "Tah dah!"},
    {"move": "bow", "color": "purple", "sound": "TOODLE_OO", "beats": 4, "lyric": "Toodle ooh!"}
  ]},
  {"key": "counting_fun", "name": "Count to Ten", "description": "One, two, three... a move for every number", "bpm": 90, "brightness": 0.25, "eye_brightness": 0, "steps": [
    {"move": "hello_wave", "color": "blue", "sound": "DASH_HI_VO", "lyric": "Hi!", "beats": 4},
    {"move": "still", "say": "Let's count to ten!", "lyric": "Let's count to ten!", "beats": 3},
    {"move": "nod_yes", "color": "blue", "say": "One!", "lyric": "One", "beats": 4},
    {"move": "tiptoe", "color": "purple", "say": "Two!", "lyric": "Two", "beats": 4},
    {"move": "wobble", "color": "pink", "say": "Three!", "lyric": "Three", "beats": 4},
    {"move": "sway", "color": "cyan", "say": "Four!", "lyric": "Four", "beats": 4},
    {"move": "nod_yes", "color": "green", "say": "Five!", "lyric": "Five", "beats": 4},
    {"move": "tiptoe", "color": "yellow", "say": "Six!", "lyric": "Six", "beats": 4},
    {"move": "wobble", "color": "orange", "say": "Seven!", "lyric": "Seven", "beats": 4},
    {"move": "sway", "color": "blue", "say": "Eight!", "lyric": "Eight", "beats": 4},
    {"move": "nod_yes", "color": "purple", "say": "Nine!", "lyric": "Nine", "beats": 4},
    {"move": "tiptoe", "color": "pink", "say": "Ten!", "lyric": "Ten", "beats": 4},
    {"move": "happy_spin", "sound": "YIPPEE", "lyric": "Yippee!", "beats": 4},
    {"move": "bow", "sound": "WAYTOGO", "lyric": "Way to go!", "beats": 4}
  ]},
  {"key": "dash_sings", "name": "Dash Sings", "description": "Dash sings Hello Hello, Doo Day Doo and Bing Bong while dancing", "bpm": 90, "brightness": 0.25, "eye_brightness": 0, "steps": [
    {"move": "hello_wave", "color": "blue", "sound": "HELLOSHIFT", "beats": 4, "lyric": "Hello, hello, hello song"},
    {"move": "twinkle", "beats": 4},
    {"move": "shimmy", "sound": "DOODAYDOO", "beats": 4, "lyric": "Doo Day Doo song"},
    {"move": "forward_back", "beats": 4},
    {"move": "circle_walk", "beats": 8},
    {"move": "happy_spin", "beats": 4},
    {"move": "diamond", "sound": "BING_BONG", "beats": 8, "lyric": "Bing Bong song"},
    {"move": "sway", "beats": 4},
    {"move": "square_dance", "beats": 8},
    {"move": "bow", "color": "pink", "sound": "TAH_DAH_01", "beats": 4, "lyric": "Tah dah!"}
  ]},
  {"key": "dino_stomp", "name": "Dino Stomp", "description": "Big friendly dinosaur steps (soft sounds)", "bpm": 90, "brightness": 0.25, "eye_brightness": 0, "steps": [
    {"move": "hello_wave", "color": "green", "sound": "HELLOECHO", "lyric": "Hellooo!", "beats": 4},
    {"move": "stomp", "color": "green", "sound": "DINOSAUR_3", "lyric": "stomp stomp", "beats": 6},
    {"move": "trunk_swing", "color": "blue", "sound": "ELEPHANT_0", "lyric": "Elephant swing", "beats": 4},
    {"move": "stomp", "color": "yellow", "sound": "HEAVYOBJEC", "sound_at": 3, "lyric": "heavy steps", "beats": 6},
    {"move": "look_up", "color": "cyan", "sound": "CURIOUS_04", "lyric": "Huh?", "beats": 4},
    {"move": "waddle", "color": "green", "sound": "CROCODILE", "lyric": "Crocodile waddle", "beats": 8},
    {"move": "wobble", "color": "orange", "sound": "CONFUSED_2", "lyric": "Dizzy!", "beats": 4},
    {"move": "circle_walk", "color": "green", "sound": "DINOSAUR_3", "sound_at": 4, "lyric": "dino circle", "beats": 8},
    {"move": "bow", "color": "pink", "sound": "HAPPYLAUGH", "lyric": "laugh and bow", "beats": 4}
  ]},
  {"key": "giggle_time", "name": "Giggle Time", "description": "Giggles, boings and silly wiggles", "bpm": 90, "brightness": 0.25, "eye_brightness": 0, "steps": [
    {"move": "hello_wave", "color": "pink", "sound": "HOWDY", "lyric": "Howdy doo!", "beats": 4},
    {"move": "wobble", "color": "cyan", "sound": "GIGGLE_03", "lyric": "giggle", "beats": 4},
    {"move": "peekaboo", "sound": "V7GIGGLEI6", "sound_at": 2, "lyric": "peekaboo giggle", "beats": 4},
    {"move": "shake_head", "color": "yellow", "sound": "FXBOING", "lyric": "Boing!", "beats": 4},
    {"move": "tiptoe", "color": "purple", "sound": "US_LIPBUZZ", "sound_at": 2, "lyric": "Brrraaah!", "beats": 4},
    {"move": "shimmy", "sound": "HAPPYLAUGH", "lyric": "laugh", "beats": 4},
    {"move": "forward_back", "color": "green", "sound": "FXBOING", "sound_at": 2, "lyric": "Boing!", "beats": 4},
    {"move": "nod_yes", "color": "pink", "sound": "WHEEYEEYEE", "lyric": "Whee yee yee!", "beats": 4},
    {"move": "happy_spin", "sound": "EXCITED_02", "lyric": "Whoo hoo!", "beats": 4},
    {"move": "bow", "color": "blue", "sound": "GIGGLE_03", "sound_at": 2, "lyric": "one more giggle", "beats": 4}
  ]},
  {"key": "good_morning", "name": "Good Morning", "description": "Rooster wakes Dash up: yawn, stretch, hello day!", "bpm": 90, "brightness": 0.25, "eye_brightness": 0, "steps": [
    {"move": "still", "color": "off", "lyric": "sleeping...", "beats": 2},
    {"move": "still", "color": "orange", "sound": "ROOSTER_01", "lyric": "Cock-a-doodle-doo!", "beats": 3},
    {"move": "yawn_stretch", "color": "yellow", "sound": "TIRED_YAWN", "lyric": "yawn", "beats": 4},
    {"move": "look_up", "sound": "BO_V7_YAWN", "lyric": "stretch", "beats": 4},
    {"move": "hello_wave", "color": "cyan", "say": "Good morning, Amen!", "lyric": "Good morning!", "beats": 4},
    {"move": "waddle", "color": "yellow", "sound": "DUCK_QUACK", "lyric": "duck says good morning", "beats": 8},
    {"move": "head_bob", "color": "green", "sound": "COW_MOO11A", "lyric": "cow says moo", "beats": 4},
    {"move": "forward_back", "color": "orange", "sound": "TRACTOR_02", "lyric": "tractor", "beats": 4},
    {"move": "happy_spin", "color": "blue", "sound": "LETS_DO_IT", "lyric": "Let's do it!", "beats": 4},
    {"move": "bow", "color": "pink", "sound": "TAH_DAH_01", "lyric": "Tah dah!", "beats": 4}
  ]},
  {"key": "hello_goodbye", "name": "Hello & Goodbye", "description": "Every way Dash says hi and bye", "bpm": 90, "brightness": 0.25, "eye_brightness": 0, "steps": [
    {"move": "hello_wave", "color": "blue", "sound": "HELLOECHO", "lyric": "Hellooo!", "beats": 4},
    {"move": "nod_yes", "color": "pink", "sound": "DASH_HI_VO", "lyric": "Hi!", "beats": 4},
    {"move": "peekaboo", "sound": "HOWDY", "sound_at": 2, "lyric": "Howdy doo!", "beats": 4},
    {"move": "forward_back", "color": "cyan", "sound": "HOWSGOING", "lyric": "How's it going?", "beats": 4},
    {"move": "still", "color": "purple", "say": "Hello Amen!", "lyric": "Hello Amen!", "beats": 3},
    {"move": "shimmy", "sound": "HEY_A", "lyric": "Hey!", "beats": 4},
    {"move": "sway", "color": "green", "sound": "CYA", "lyric": "See ya!", "beats": 4},
    {"move": "wobble", "color": "yellow", "sound": "TOODLE_OO", "lyric": "Toodle ooh!", "beats": 4},
    {"move": "bow", "color": "pink", "sound": "BLOW_KISS", "sound_at": 2, "lyric": "blow a kiss", "beats": 4},
    {"move": "still", "color": "blue", "sound": "BO_V7_VARI", "lyric": "Bye!", "beats": 3}
  ]},
  {"key": "peekaboo_game", "name": "Peekaboo", "description": "Hide, pop back, giggle", "bpm": 90, "brightness": 0.25, "eye_brightness": 0, "steps": [
    {"move": "hello_wave", "color": "blue", "sound": "HELLOECHO", "beats": 4, "lyric": "Hellooo!"},
    {"move": "peekaboo", "sound": "V7GIGGLEI6", "sound_at": 2, "beats": 4, "lyric": "peekaboo! (giggle)"},
    {"move": "peekaboo", "sound": "GIGGLE_03", "sound_at": 2, "beats": 4, "lyric": "peekaboo! (giggle)"},
    {"move": "shake_head", "color": "purple", "sound": "DASH_WHAA1", "beats": 4, "lyric": "Wha?"},
    {"move": "peekaboo", "sound": "HAPPYLAUGH", "sound_at": 2, "beats": 4, "lyric": "peekaboo! (laugh)"},
    {"move": "shimmy", "sound": "EXCITED_02", "beats": 4, "lyric": "Whoo hoo!"},
    {"move": "peekaboo", "sound": "SURPRISE02", "sound_at": 2, "beats": 4, "lyric": "peekaboo! (ohhh!)"},
    {"move": "rock_a_bye", "color": "cyan", "sound": "V7GIGGLEI6", "beats": 4, "lyric": "giggle"},
    {"move": "bow", "color": "pink", "sound": "BLOW_KISS", "sound_at": 2, "beats": 4, "lyric": "blow a kiss"}
  ]},
  {"key": "rainbow_colours", "name": "Rainbow Colours", "description": "Learn the colours with Dash: red, yellow, blue...", "bpm": 90, "brightness": 0.25, "eye_brightness": 0, "steps": [
    {"move": "hello_wave", "color": "blue", "sound": "HELLOECHO", "lyric": "Hellooo!", "beats": 4},
    {"move": "still", "say": "Let's learn colours!", "lyric": "Let's learn colours!", "beats": 3},
    {"move": "sway", "color": "red", "say": "Red!", "lyric": "Red", "beats": 4},
    {"move": "nod_yes", "color": "orange", "say": "Orange!", "lyric": "Orange", "beats": 4},
    {"move": "shimmy", "color": "yellow", "say": "Yellow!", "lyric": "Yellow", "beats": 4},
    {"move": "forward_back", "color": "green", "say": "Green!", "lyric": "Green", "beats": 4},
    {"move": "wobble", "color": "blue", "say": "Blue!", "lyric": "Blue", "beats": 4},
    {"move": "peekaboo", "color": "purple", "say": "Purple!", "lyric": "Purple", "beats": 4},
    {"move": "happy_spin", "color": "pink", "say": "Pink!", "lyric": "Pink", "beats": 4},
    {"move": "twinkle", "say": "A rainbow!", "sound": "DASH_WOW_3", "sound_at": 2, "lyric": "Rainbow! wow", "beats": 4},
    {"move": "bow", "color": "purple", "sound": "TAH_DAH_01", "lyric": "Tah dah!", "beats": 4}
  ]},
  {"key": "rocket_ride", "name": "Rocket Ride", "description": "3, 2, 1... blast off and zoom around", "bpm": 90, "brightness": 0.25, "eye_brightness": 0, "steps": [
    {"move": "hello_wave", "color": "blue", "sound": "HEREICOME", "lyric": "Here I come!", "beats": 4},
    {"move": "nod_yes", "color": "orange", "say": "Three... two... one... blast off!", "lyric": "3, 2, 1", "beats": 4},
    {"move": "zoom", "sound": "SHORTBOOST", "lyric": "Zoom!", "beats": 4},
    {"move": "big_circle", "sound": "EXCITED_01", "lyric": "fly around, wheee!", "beats": 12},
    {"move": "zoom", "sound": "SHORTBOOST", "lyric": "Zoom again!", "beats": 4},
    {"move": "slow_spin", "color": "purple", "sound": "DASH_WOW_3", "lyric": "Wow, stars!", "beats": 4},
    {"move": "twinkle", "lyric": "twinkle stars", "beats": 4},
    {"move": "diamond", "color": "cyan", "sound": "YAHOO_02", "sound_at": 6, "lyric": "diamond... yahoo!", "beats": 8},
    {"move": "still", "color": "blue", "say": "Landing!", "lyric": "Landing", "beats": 2},
    {"move": "bow", "sound": "TAH_DAH_01", "lyric": "Tah dah!", "beats": 4}
  ]},
  {"key": "sleepy_time", "name": "Sleepy Time", "description": "Slow, calm and extra dim for winding down", "bpm": 60, "brightness": 0.12, "eye_brightness": 0, "steps": [
    {"move": "yawn_stretch", "color": "blue", "sound": "TIRED_YAWN", "beats": 4, "lyric": "Yawn"},
    {"move": "rock_a_bye", "repeat": 2, "beats": 8, "lyric": "rock-a-bye"},
    {"move": "sway", "color": "purple", "beats": 4, "lyric": "sway"},
    {"move": "slow_spin", "color": "blue", "beats": 4, "lyric": "slow turn"},
    {"move": "rock_a_bye", "repeat": 2, "color": "purple", "beats": 8, "lyric": "rock-a-bye"},
    {"move": "yawn_stretch", "sound": "BO_V7_YAWN", "beats": 4, "lyric": "Ahh"},
    {"move": "bow", "color": "blue", "sound": "SNORING", "sound_at": 2, "beats": 4, "lyric": "snore"},
    {"move": "still", "sound": "KISS", "beats": 4, "lyric": "goodnight kiss"}
  ]},
  {"key": "superstar", "name": "Superstar Amen", "description": "Dash cheers: awesome, way to go, fantastic!", "bpm": 90, "brightness": 0.25, "eye_brightness": 0, "steps": [
    {"move": "hello_wave", "color": "yellow", "sound": "HELLOECHO", "lyric": "Hellooo!", "beats": 4},
    {"move": "still", "color": "purple", "say": "Amen, you are a superstar!", "lyric": "Amen, you are a superstar!", "beats": 3},
    {"move": "happy_spin", "color": "pink", "sound": "AWESOME", "lyric": "Awesome!", "beats": 4},
    {"move": "nod_yes", "color": "cyan", "sound": "WAYTOGO", "lyric": "Way to go!", "beats": 4},
    {"move": "zoom", "sound": "FANTASTIC", "lyric": "Fantastic!", "beats": 4},
    {"move": "shimmy", "sound": "YIPPEE_02", "lyric": "Yippee!", "beats": 4},
    {"move": "big_circle", "sound": "HAVINGFUN1", "lyric": "Whoooo!", "beats": 12},
    {"move": "wobble", "color": "yellow", "sound": "THATS_COOL", "lyric": "That's cool!", "beats": 4},
    {"move": "bow", "color": "pink", "sound": "AREAWESOME", "lyric": "You are awesome", "beats": 4}
  ]},
  {"key": "tiptoe_ballet", "name": "Tiptoe Ballet", "description": "Slow, graceful and dim, with soft spins", "bpm": 72, "brightness": 0.15, "eye_brightness": 0, "steps": [
    {"move": "bow", "color": "purple", "lyric": "ballet bow", "beats": 4},
    {"move": "tiptoe", "color": "blue", "lyric": "tiptoe", "beats": 4},
    {"move": "slow_spin", "color": "pink", "lyric": "twirl", "beats": 4},
    {"move": "sway", "color": "purple", "sound": "AWWW_04", "lyric": "Awww", "beats": 4},
    {"move": "tiptoe", "color": "cyan", "lyric": "tiptoe", "beats": 4},
    {"move": "twinkle", "lyric": "twinkle", "beats": 4},
    {"move": "slow_spin", "color": "blue", "lyric": "twirl", "beats": 4},
    {"move": "rock_a_bye", "color": "purple", "lyric": "gentle rock", "beats": 4},
    {"move": "bow", "color": "pink", "sound": "KISS", "sound_at": 2, "lyric": "kiss", "beats": 4}
  ]}
];
const SONGS = {
  "twinkle": {"title": "Twinkle Twinkle / ABC / Baa Baa", "bpm": 90, "notes": "C C G G A A G2 | F F E E D D C2 | G G F F E E D2 | G G F F E E D2 | C C G G A A G2 | F F E E D D C2"},
  "mary_lamb": {"title": "Mary Had a Little Lamb", "bpm": 100, "notes": "E D C D E E E2 | D D D2 E G G2 | E D C D E E E E | D D E D C4"},
  "row_boat": {"title": "Row, Row, Row Your Boat", "bpm": 120, "notes": "C1.5 C1.5 C D.5 E1.5 | E D.5 E F.5 G3 | C'.5 C'.5 C'.5 G.5 G.5 G.5 E.5 E.5 E.5 C.5 C.5 C.5 | G F.5 E D.5 C3"},
  "frere_jacques": {"title": "Frère Jacques (Are You Sleeping)", "bpm": 110, "notes": "C D E C | C D E C | E F G2 | E F G2 | G.5 A.5 G.5 F.5 E C | G.5 A.5 G.5 F.5 E C | C G, C2 | C G, C2"},
  "london_bridge": {"title": "London Bridge", "bpm": 110, "notes": "G1.5 A.5 G F | E F G2 | D E F2 | E F G2 | G1.5 A.5 G F | E F G2 | D2 G2 | E C3"},
  "hot_cross_buns": {"title": "Hot Cross Buns", "bpm": 100, "notes": "E D C2 | E D C2 | C.5 C.5 C.5 C.5 D.5 D.5 D.5 D.5 | E D C2"},
  "happy_birthday": {"title": "Happy Birthday", "bpm": 100, "notes": "G,.75 G,.25 A, G, C B,2 | G,.75 G,.25 A, G, D C2 | G,.75 G,.25 G E C B, A,2 | F.75 F.25 E C D C3"},
  "old_macdonald": {"title": "Old MacDonald", "bpm": 110, "notes": "C C C G, A, A, G,2 | E E D D C3 G, | C C C G, A, A, G,2 | E E D D C3 R | G,.5 G,.5 C C C2 | G,.5 G,.5 C C C2 | C.5 C.5 C C.5 C.5 C | C.5 C.5 C.5 C.5 C C | C C C G, A, A, G,2 | E E D D C4"},
  "this_old_man": {"title": "This Old Man", "bpm": 110, "notes": "G E G2 | G E G2 | A G F E | D E F2 | E F G C | C C.5 C.5 C D | E F G2 | G D D F | E D C2"},
  "jingle_bells": {"title": "Jingle Bells", "bpm": 120, "notes": "E E E2 | E E E2 | E G C1.5 D.5 | E4 | F F F1.5 F.5 | F E E E.5 E.5 | E D D E | D2 G2 | E E E2 | E E E2 | E G C1.5 D.5 | E4 | F F F F | F E E E.5 E.5 | G G F D | C4"},
  "lullaby": {"title": "Brahms' Lullaby", "bpm": 72, "notes": "E.5 E.5 G2 | E.5 E.5 G2 | E.5 G.5 C' B1.5 A.5 A G2 | D.5 E.5 F D D.5 E.5 F2 | D.5 F.5 B.5 A.5 G B C'2 | E.5 E.5 G2 | E.5 E.5 G2 | E.5 G.5 C' B1.5 A.5 A G2 | D.5 E.5 F D D.5 E.5 F2 | D.5 F.5 B.5 A.5 G B C'3", "calm": true}
};
const LIVELY_MOVES = [["twinkle", 4], ["forward_back", 4], ["shimmy", 4], ["circle_walk", 8], ["peekaboo", 4], ["happy_spin", 4], ["diamond", 8], ["sway", 4], ["head_bob", 4], ["square_dance", 8], ["look_up", 4], ["choo_choo", 8]];
const CALM_MOVES = [["sway", 4], ["rock_a_bye", 4], ["twinkle", 4], ["look_up", 4], ["rock_a_bye", 4], ["slow_spin", 4], ["bow", 4]];
const SOFT_COLORS = ["blue", "purple", "pink", "cyan", "green", "yellow"];
const BABY_MOVES = [["Hello wave", "hello_wave"], ["Peekaboo", "peekaboo"], ["Twinkle", "twinkle"], ["Shimmy", "shimmy"], ["Sway", "sway"], ["Head shake", "shake_head"], ["Nod", "head_bob"], ["Look up", "look_up"], ["Rock-a-bye", "rock_a_bye"], ["Back & forth", "forward_back"], ["Small circle", "circle_walk"], ["Big circle", "big_circle"], ["Diamond", "diamond"], ["Square", "square_dance"], ["Happy spin", "happy_spin"], ["Choo choo", "choo_choo"], ["Waddle", "waddle"], ["Gallop", "gallop"], ["Elephant", "trunk_swing"], ["Bow", "bow"], ["Yes yes!", "nod_yes"], ["Rocket zoom", "zoom"], ["Tiptoe", "tiptoe"], ["Wobble", "wobble"], ["Dino stomp", "stomp"]];
const SOUND_GROUPS = [["Animals", [["Cow", "COW_MOO11A"], ["Duck", "DUCK_QUACK"], ["Cat", "FX_CAT_01"], ["Dog", "FX_DOG_02"], ["Horse", "HORSEWHIN3"], ["Pig", "PIGSNORT_2"], ["Elephant", "ELEPHANT_0"], ["Goat", "FX_03_GOAT"], ["Rooster", "ROOSTER_01"], ["Turkey", "GOBBLE_001"]]], ["Fun", [["Hello!", "HELLOECHO"], ["Hi!", "DASH_HI_VO"], ["Giggle", "GIGGLE_03"], ["Giggle 2", "V7GIGGLEI6"], ["Laugh", "HAPPYLAUGH"], ["Kiss", "BLOW_KISS"], ["Wheee!", "EXCITED_01"], ["Yippee!", "YIPPEE"], ["Tah dah!", "TAH_DAH_01"], ["Wow!", "DASH_WOW_3"], ["Boing!", "FXBOING"], ["Whistle", "WHISTLE_A"], ["Awww", "AWWW_04"], ["Yawn", "TIRED_YAWN"], ["Bye!", "BO_V7_VARI"]]], ["Vehicles", [["Train", "TRAIN_WHIS"], ["Car horn", "HAPPY_HONK"], ["Truck", "TRUCKHORN"], ["Tugboat", "TUGBOAT_01"], ["Helicopter", "HELICOPTER"], ["Vroom", "VROOM"], ["Tractor", "TRACTOR_02"], ["Doorbell", "DBDELIVERY"]]], ["Dash's songs", [["Doo Day Doo", "DOODAYDOO"], ["Bing Bong", "BING_BONG"], ["Hello Hello", "HELLOSHIFT"], ["Happy Birthday", "BIRTHDAY"], ["Inputs & Outputs", "INPUTS"]]], ["My recordings (record them in the Wonder app)", [["Slot 1", "VOICE0"], ["Slot 2", "VOICE1"], ["Slot 3", "VOICE2"], ["Slot 4", "VOICE3"], ["Slot 5", "VOICE4"], ["Slot 6", "VOICE5"], ["Slot 7", "VOICE6"], ["Slot 8", "VOICE7"], ["Slot 9", "VOICE8"], ["Slot 10", "VOICE9"]]]];
const ALL_SOUNDS = {"ALRIGHT_03": "All right!", "AREAWESOME": "You, my good friend, are awesome", "AWESOME": "Awesome", "AWWW_04": "Awww", "BING_BONG": "Bing Bong song", "BIRTHDAY": "Happy birthday!", "BLOW_KISS": "Blow kiss", "BO_V7_VARI": "Bye!", "BO_V7_YAWN": "Ahh", "BOT_CUTE_0": "Weird beeps 1", "BRAGGING1A": "Bragging", "BREAKDOWN": "Car trouble", "BURP": "Burp!", "BWAHH": "Bwahh!", "CHANGETIRE": "Change tire", "CHARGE_03": "Charge 1", "CHARGE_04": "Charge 2", "COMING": "Coming!", "CONFUSED_1": "Aiyiyi", "CONFUSED_2": "Dizzy", "CONFUSED_3": "Uh uh", "CONFUSED_5": "Whoa! 1", "CONFUSED_6": "Pffft!", "CONFUSED_8": "Whoa! 2", "COOL": "Cool!", "COW_MOO11A": "Cow", "CROCODILE": "Crocodile", "CURIOUS_04": "Huh? 1", "CURIOUS_05": "Unh!", "CURIOUS_06": "Huh? 2", "CYA": "See ya!", "DASH_HI_VO": "Hi!", "DASH_OKAY1": "Okay 3", "DASH_WHAA1": "Wha?", "DASH_WOW_3": "Wow!", "DBDELIVERY": "Doorbell", "DINOSAUR_3": "Dinosaur", "DOODAYDOO": "Doo Day Doo song", "DUCK_QUACK": "Duck", "ELEPHANT_0": "Elephant", "ENGINE_REV": "Engine", "EXCITED_01": "Wheee!", "EXCITED_02": "Whoo hoo!", "EXCITED_06": "Whoo wee!", "FANTASTIC": "Fantastic", "FLATTIRE2A": "Flat tire", "FORGET_IT": "Forget it!", "FX_03_GOAT": "Goat", "FX_CAT_01": "Cat", "FX_DOG_02": "Dog", "FX_LION_01": "Lion", "FXBOING": "Boing!", "GIGGLE_03": "Giggle 1", "GOBBLE_001": "Gobble", "GOOD_ONE": "Good one", "GOODBYE": "Goodbye", "GOTTADOIT": "Got to do it!", "GROWL_11A": "Growl", "HAHAHOT": "Ha, ha, hot!", "HAPPY_HONK": "Car horn", "HAPPYLAUGH": "Laugh", "HAVINGFUN1": "Whoooo!", "HEAVYOBJEC": "Grunt", "HELICOPTER": "Helicopter", "HELLOECHO": "Helloooo!", "HELLOSHIFT": "Hello, hello, hello song", "HELP_HELP": "Help!", "HEREICOME": "Here I come!", "HEY_A": "Hey 1", "HEY_B": "Hey 2", "HEY_C": "Hey 3", "HMM_MAYBE": "Hmm, maybe...", "HMM_NO": "Hmm, no", "HORSEWHIN3": "Horse", "HOWDY": "Howdy doo!", "HOWSGOING": "How's it going?", "HUH_06": "Huh? 3", "HUMPH": "Humph!", "I_SEE": "I see...", "INPUTS": "Inputs and Outputs song", "INTRESTING": "Interesting...", "KISS": "Kiss", "LETMESEE": "Let me see that one", "LETS_DO_IT": "Let's do it!", "LETS_GO": "Let's go! 3", "LETSGO_02": "Let's go! 1", "LETSGO_03": "Let's go! 2", "LOOK_THAT": "Look at that", "ME_SEE": "Let me see", "NERVOUS_01": "Nervous 1", "NERVOUS_03": "Nervous 2", "NERVOUS_06": "Nervous 3", "NERVOUS_07": "Nervous 4", "NERVOUS_09": "Nervous 5", "NERVOUS_10": "Nervous 6", "NO_FEAR": "No fear!", "NO_WAY": "No way!", "NOT_GOOD": "Not good", "NOTTHATONE": "Not that one", "OH_NO_UNH": "Oh no... un nuh", "OHH_06": "Ohhh!", "OKALRIGHT1": "Okay, alright", "OKAY_03": "Okay", "ON_THE_WAY": "On the way", "OOPS_02": "Oops 1", "OOPS_03": "Oops 2", "OT_CUTE_03": "Weird beeps 2", "OT_CUTE_04": "Weird beeps 3", "PIGSNORT_2": "Pig", "RASPBERRY": "Raspberry", "ROAR": "Monster roar", "ROBOT_01": "Robot 1", "ROBOT_02": "Robot 2", "ROBOT_03": "Robot 3", "ROBOT_04": "Robot 4", "ROBOT_05": "Robot 5", "ROBOT_06": "Robot 6", "ROBOT_07": "Robot 7", "ROBOT_08": "Robot 8", "ROOSTER_01": "Rooster", "SCARED_ME": "Haha, you scared me!", "SHORTBOOST": "Short rocket boost", "SIGH_DASH": "Sigh", "SNORING": "Snore", "SPEEDBOOST": "Rocket boost", "SPINOUT_01": "Spin out", "SURPRISE02": "Ohhh! (surprise)", "TAH_DAH_01": "Tah dah!", "THATS_COOL": "That's cool!", "THATS_IT": "That's it!", "TIRED_YAWN": "Yawn", "TIRESQUEAL": "Tire squeal", "TOODLE_OO": "Toodle ooh!", "TOODLES": "Toodles...", "TRACTOR_02": "Tractor", "TRAIN_WHIS": "Train", "TRDELIVERY": "Truck beeps", "TRUCKHORN": "Truck horn", "TRUMPET_01": "Charge 3", "TUGBOAT_01": "Tugboat", "UMMHMM_02": "Umm hmm", "US_LIPBUZZ": "Brrrraaaahhh!", "V7_OHNO_09": "Oh no!", "V7GIGGLEI6": "Giggle 2", "VROOM": "Vroom vroom!", "WAYTOGO": "Way to go!", "WELL_OKAY": "Well... okay", "WHASHORT": "Wha? 1", "WHAT_THE1": "What the...?", "WHEEYEEYEE": "Whee yee yee!", "WHISTLE_A": "Whistle 1", "WHISTLE_B": "Whistle 2", "WHUH_OH_20": "Wuh oh!", "WOAH_NO": "Whoa, no!", "WUH_HO_5": "Wuh ho!", "YAH_02": "Yeah!", "YAHOO_02": "Yahoo!", "YAUHHUH": "Yeah uh huh", "YEEHAW": "Yeehaw!", "YIPPEE": "Yippee! 1", "YIPPEE_02": "Yippee! 2", "VOICE0": "My recording 1", "VOICE1": "My recording 2", "VOICE2": "My recording 3", "VOICE3": "My recording 4", "VOICE4": "My recording 5", "VOICE5": "My recording 6", "VOICE6": "My recording 7", "VOICE7": "My recording 8", "VOICE8": "My recording 9", "VOICE9": "My recording 10"};
const SIGHT_WORDS = ["the", "of", "and", "a", "to", "in", "is", "you", "that", "it", "he", "was", "for", "on", "are", "as", "with", "his", "they", "I", "at", "be", "this", "have", "from", "or", "one", "had", "by", "words", "but", "not", "what", "all", "were", "we", "when", "your", "can", "said", "there", "use", "an", "each", "which", "she", "do", "how", "their", "if", "will", "up", "other", "about", "out", "many", "then", "them", "these", "so", "some", "her", "would", "make", "like", "him", "into", "time", "has", "look", "two", "more", "write", "go", "see", "number", "no", "way", "could", "people", "my", "than", "first", "water", "been", "call", "who", "oil", "its", "now", "find", "long", "down", "day", "did", "get", "come", "made", "may", "part"];
