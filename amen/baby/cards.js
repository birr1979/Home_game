// Baby Learn content. Each card: e = picture (emoji), w = the word shown, s = what the voice says.
// Optional: bg/fg colours, n = how many pictures to count, big = a big letter or number above the picture,
// svg = a drawing instead of an emoji.
'use strict';

const BRIGHT = ['#ff8fb8', '#ffc061', '#ffe45c', '#7ee89a', '#6fd0ff', '#b49bff', '#ff9e7a', '#6ee6d4'];

const ANIMALS = [
  ['🐮', 'Cow', 'Moo! Moo!'], ['🐶', 'Dog', 'Woof woof!'], ['🐱', 'Cat', 'Meow!'],
  ['🦆', 'Duck', 'Quack quack!'], ['🐷', 'Pig', 'Oink oink!'], ['🐑', 'Sheep', 'Baa baa!'],
  ['🐴', 'Horse', 'Neigh!'], ['🐔', 'Chicken', 'Cluck cluck!'], ['🦁', 'Lion', 'Roar!'],
  ['🐘', 'Elephant', 'Toot toot!'], ['🐵', 'Monkey', 'Ooh ooh, ah ah!'], ['🐸', 'Frog', 'Ribbit!'],
  ['🦉', 'Owl', 'Hoo hoo!'], ['🐝', 'Bee', 'Buzz buzz!'], ['🐟', 'Fish', 'Blub blub!'],
  ['🐦', 'Bird', 'Tweet tweet!'], ['🐻', 'Bear', 'Grr!'], ['🐭', 'Mouse', 'Squeak squeak!'],
  ['🐰', 'Bunny', 'Hop hop hop!'], ['🐢', 'Turtle', 'Slow and steady!'],
].map(([e, w, sound]) => ({ e, w, s: `${w}! The ${w.toLowerCase()} says ${sound}` }));

const COLOURS = [
  ['Red', '#ef3b3b', '#fff', '🍎', 'a red apple'], ['Orange', '#ff8c1a', '#fff', '🍊', 'an orange orange'],
  ['Yellow', '#ffd60a', '#3b2a00', '🍌', 'a yellow banana'], ['Green', '#2fb84f', '#fff', '🐸', 'a green frog'],
  ['Blue', '#2f7bff', '#fff', '🐳', 'a blue whale'], ['Purple', '#8b45e6', '#fff', '🍇', 'purple grapes'],
  ['Pink', '#ff6fae', '#fff', '🌸', 'a pink flower'], ['Brown', '#8b5a2b', '#fff', '🐻', 'a brown bear'],
  ['Black', '#1b1b1f', '#fff', '🎱', 'a black ball'], ['White', '#ffffff', '#2b2140', '☁️', 'a white cloud'],
].map(([w, bg, fg, e, thing]) => ({ e, w, bg, fg, s: `${w}! Look, ${thing}.` }));

const NUMBER_WORDS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const NUMBER_THINGS = ['🐥', '🍎', '⭐', '🐟', '🎈', '🍓', '🐞', '🌸', '🚗', '🍪'];
const NUMBERS = NUMBER_WORDS.map((w, i) => ({
  big: String(i + 1), e: NUMBER_THINGS[i], n: i + 1, w,
  s: i === 0 ? 'One!' : `${w}! One, ${NUMBER_WORDS.slice(1, i + 1).join(', ').toLowerCase()}.`,
}));

const LETTERS = [
  ['🍎', 'Apple'], ['⚽', 'Ball'], ['🐱', 'Cat'], ['🐶', 'Dog'], ['🐘', 'Elephant'], ['🐟', 'Fish'],
  ['🍇', 'Grapes'], ['🎩', 'Hat'], ['🍦', 'Ice cream'], ['🧃', 'Juice'], ['🔑', 'Key'], ['🦁', 'Lion'],
  ['🌙', 'Moon'], ['👃', 'Nose'], ['🍊', 'Orange'], ['🐷', 'Pig'], ['👸', 'Queen'], ['🌈', 'Rainbow'],
  ['☀️', 'Sun'], ['🌳', 'Tree'], ['☂️', 'Umbrella'], ['🎻', 'Violin'], ['🐳', 'Whale'], ['🦊', 'Fox'],
  ['🪀', 'Yo-yo'], ['🦓', 'Zebra'],
].map(([e, w], i) => {
  const L = String.fromCharCode(65 + i);
  return {
    big: L + L.toLowerCase(), e, w,
    s: L === 'X' ? 'X! Fox ends with X.' : `${L}! ${L} is for ${w.toLowerCase()}.`,
  };
});

// Shapes are drawn, not emoji, so they look the same on every device.
const SHAPE_PATHS = {
  Circle: '<circle cx="100" cy="100" r="80"/>',
  Square: '<rect x="25" y="25" width="150" height="150" rx="10"/>',
  Triangle: '<path d="M100 18 186 172H14Z" stroke-linejoin="round"/>',
  Star: '<path d="M100 12l25 55 60 7-45 41 13 59-53-30-53 30 13-59-45-41 60-7z"/>',
  Heart: '<path d="M100 178S20 124 20 72a40 40 0 0 1 80-12 40 40 0 0 1 80 12c0 52-80 106-80 106z"/>',
  Diamond: '<path d="M100 10 180 100 100 190 20 100Z"/>',
  Oval: '<ellipse cx="100" cy="100" rx="88" ry="60"/>',
  Rectangle: '<rect x="12" y="50" width="176" height="100" rx="10"/>',
};
const SHAPES = [
  ['Circle', '#ff4d6d', 'red'], ['Square', '#3a86ff', 'blue'], ['Triangle', '#2fb84f', 'green'],
  ['Star', '#ffc300', 'yellow'], ['Heart', '#ff5fa2', 'pink'], ['Diamond', '#8b45e6', 'purple'],
  ['Oval', '#ff8c1a', 'orange'], ['Rectangle', '#14b8a6', 'teal'],
].map(([w, c, name]) => ({
  svg: `<svg viewBox="0 0 200 200" fill="${c}">${SHAPE_PATHS[w]}</svg>`, w, bg: '#fff8e8', fg: '#2b2140',
  s: `${w}! A ${name} ${w.toLowerCase()}.`,
}));

const FOOD = [
  ['🍎', 'Apple'], ['🍌', 'Banana'], ['🍼', 'Milk'], ['🍞', 'Bread'], ['🥕', 'Carrot'], ['🥚', 'Egg'],
  ['🧀', 'Cheese'], ['🍓', 'Strawberry'], ['🍉', 'Watermelon'], ['🥑', 'Avocado'], ['🍚', 'Rice'],
  ['🥦', 'Broccoli'], ['🍪', 'Cookie'], ['💧', 'Water'],
].map(([e, w]) => ({ e, w, s: `${w}! Yum yum, ${w.toLowerCase()}.` }));

const VEHICLES = [
  ['🚗', 'Car', 'Vroom vroom!'], ['🚌', 'Bus', 'Beep beep!'], ['🚂', 'Train', 'Choo choo!'],
  ['✈️', 'Airplane', 'Zoom! Up in the sky.'], ['⛵', 'Boat', 'Splash splash!'], ['🚲', 'Bike', 'Ring ring!'],
  ['🚚', 'Truck', 'Honk honk!'], ['🚒', 'Fire truck', 'Nee naw, nee naw!'], ['🚁', 'Helicopter', 'Whirr whirr!'],
  ['🚀', 'Rocket', 'Three, two, one, blast off!'], ['🚜', 'Tractor', 'Chug chug!'], ['🚑', 'Ambulance', 'Wee woo, wee woo!'],
].map(([e, w, sound]) => ({ e, w, s: `${w}! ${sound}` }));

const BODY = [
  ['👀', 'Eyes', 'Where are your eyes?'], ['👃', 'Nose', 'Boop! Where is your nose?'],
  ['👂', 'Ears', 'Ears hear! Where are your ears?'], ['👄', 'Mouth', 'Where is your mouth?'],
  ['✋', 'Hand', 'Wave your hand! Hi!'], ['🦶', 'Feet', 'Kick kick, little feet!'],
  ['🦷', 'Teeth', 'Brush brush brush!'], ['💪', 'Arms', 'Big strong arms!'],
  ['🦵', 'Legs', 'Kick your legs!'], ['👶', 'Baby', 'That is a baby, just like you!'],
].map(([e, w, line]) => ({ e, w, s: `${w}! ${line}` }));

const FIRST_WORDS = [
  ['👩', 'Mama', 'Mama! Mama loves you.'], ['👨', 'Dada', 'Dada! Dada loves you.'],
  ['👋', 'Hello', 'Hello! Hi there!'], ['👋', 'Bye-bye', 'Bye-bye! See you soon.'],
  ['⚽', 'Ball', 'Ball! Roll the ball.'], ['🍼', 'Milk', 'Milk! Yummy milk.'],
  ['➕', 'More', 'More! More please.'], ['🙌', 'All done', 'All done!'],
  ['⬆️', 'Up', 'Up, up, up!'], ['😴', 'Sleep', 'Sleep. Night night.'],
  ['🛁', 'Bath', 'Bath time! Splash!'], ['📖', 'Book', 'Book! Let\'s read.'],
  ['🤗', 'Hug', 'Hug! A big hug.'], ['😘', 'Kiss', 'Kiss! Mwah!'],
  ['😊', 'Happy', 'Happy! Smile!'], ['😢', 'Sad', 'Sad. Boo hoo. A hug makes it better.'],
].map(([e, w, s]) => ({ e, w, s }));

const NATURE = [
  ['☀️', 'Sun', 'The sun is warm and bright.'], ['🌙', 'Moon', 'The moon comes out at night.'],
  ['⭐', 'Star', 'Twinkle twinkle!'], ['☁️', 'Cloud', 'Fluffy cloud.'],
  ['🌧️', 'Rain', 'Pitter patter, rain!'], ['🌈', 'Rainbow', 'So many colours!'],
  ['❄️', 'Snow', 'Cold, cold snow!'], ['🌳', 'Tree', 'A big tall tree.'],
  ['🌸', 'Flower', 'Smell the flower. Mmm!'], ['🍃', 'Leaf', 'A little green leaf.'],
  ['🌊', 'Water', 'Splash splash!'], ['🔥', 'Fire', 'Hot! Don\'t touch.'],
].map(([e, w, line]) => ({ e, w, s: `${w}! ${line}` }));

const ROBOTS = [
  ['🤖', 'Robot', 'Beep boop! A robot is a helper machine.'],
  ['💻', 'Computer', 'A computer helps us think and make things.'],
  ['🧠', 'Brain', 'Your brain thinks. Think, think, think!'],
  ['💡', 'Idea', 'Ding! A new idea!'],
  ['❓', 'Ask', 'Ask a question. Why? How?'],
  ['💬', 'Talk', 'We can talk to computers, and they talk back.'],
  ['🔢', 'Numbers', 'Computers love numbers. One, two, three!'],
  ['🧱', 'Build', 'Build it, block by block.'],
  ['🚀', 'Explore', 'Let\'s explore and learn!'],
  ['❤️', 'Kind', 'Be kind. Robots and people, too.'],
].map(([e, w, line]) => ({ e, w, s: `${w}! ${line}` }));

// High contrast black, white and red patterns: what young babies see best.
const B = '#111', R = '#e0262b';
const ring = (n) => Array.from({ length: n }, (_, i) => `<circle cx="100" cy="100" r="${92 - i * (92 / n)}" fill="${i % 2 ? '#fff' : B}"/>`).join('');
const LOOK = [
  ['Circles', ring(6)],
  ['Squares', Array.from({ length: 36 }, (_, i) => ((i % 6) + Math.floor(i / 6)) % 2 ? '' : `<rect x="${(i % 6) * 33 + 1}" y="${Math.floor(i / 6) * 33 + 1}" width="33" height="33" fill="${B}"/>`).join('')],
  ['Stripes', Array.from({ length: 5 }, (_, i) => `<rect x="${i * 40 + 2}" y="2" width="20" height="196" fill="${B}"/>`).join('')],
  ['Happy face', `<circle cx="100" cy="100" r="88" fill="#fff" stroke="${B}" stroke-width="12"/><circle cx="68" cy="80" r="14" fill="${B}"/><circle cx="132" cy="80" r="14" fill="${B}"/><path d="M60 122q40 40 80 0" fill="none" stroke="${B}" stroke-width="12" stroke-linecap="round"/><circle cx="48" cy="118" r="10" fill="${R}"/><circle cx="152" cy="118" r="10" fill="${R}"/>`],
  ['Dots', Array.from({ length: 9 }, (_, i) => `<circle cx="${(i % 3) * 66 + 34}" cy="${Math.floor(i / 3) * 66 + 34}" r="24" fill="${i === 4 ? R : B}"/>`).join('')],
  ['Zigzag', [40, 100, 160].map((y) => `<path d="M8 ${y}l23-24 23 24 23-24 23 24 23-24 23 24 23-24 23 24" fill="none" stroke="${B}" stroke-width="14" stroke-linejoin="round"/>`).join('')],
  ['Red heart', `<path d="M100 178S20 124 20 72a40 40 0 0 1 80-12 40 40 0 0 1 80 12c0 52-80 106-80 106z" fill="${R}" stroke="${B}" stroke-width="10"/>`],
  ['Boxes', Array.from({ length: 5 }, (_, i) => `<rect x="${8 + i * 19}" y="${8 + i * 19}" width="${184 - i * 38}" height="${184 - i * 38}" fill="${i % 2 ? '#fff' : B}"/>`).join('')],
  ['Star', `<path d="M100 10l26 58 62 6-47 42 14 61-55-32-55 32 14-61-47-42 62-6z" fill="${B}"/><circle cx="100" cy="108" r="22" fill="${R}"/>`],
  ['Waves', [45, 100, 155].map((y) => `<path d="M0 ${y}q25-28 50 0t50 0 50 0 50 0" fill="none" stroke="${B}" stroke-width="14"/>`).join('')],
].map(([w, body]) => ({ svg: `<svg viewBox="0 0 200 200">${body}</svg>`, w, bg: '#fff', fg: '#111', s: `${w}!`, quiet: true }));

// Menu tiles. kind: 'cards' (flash cards), 'peek' (peekaboo: tap to uncover, tap again for the next), 'party' (tap anywhere) or 'songs' (lullabies).
const CATEGORIES = [
  { id: 'animals', icon: '🐮', title: 'Animals', color: '#ffd166', cards: ANIMALS },
  { id: 'colours', icon: '🎨', title: 'Colours', color: '#ff8fb8', cards: COLOURS },
  { id: 'numbers', icon: '🔢', title: 'Numbers', color: '#6fd0ff', cards: NUMBERS },
  { id: 'letters', icon: '🔤', title: 'ABC', color: '#b49bff', cards: LETTERS },
  { id: 'shapes', icon: '🔷', title: 'Shapes', color: '#7ee89a', cards: SHAPES },
  { id: 'food', icon: '🍓', title: 'Food', color: '#ff9e7a', cards: FOOD },
  { id: 'vehicles', icon: '🚗', title: 'Vehicles', color: '#6ee6d4', cards: VEHICLES },
  { id: 'body', icon: '👀', title: 'My Body', color: '#ffc061', cards: BODY },
  { id: 'words', icon: '👋', title: 'First Words', color: '#ff8fb8', cards: FIRST_WORDS },
  { id: 'nature', icon: '🌈', title: 'Nature', color: '#7ee89a', cards: NATURE },
  { id: 'robots', icon: '🤖', title: 'Robots & AI', color: '#6fd0ff', cards: ROBOTS },
  { id: 'look', icon: '🦓', title: 'Look & See', color: '#e9e9ee', cards: LOOK, note: 'black & white' },
  { id: 'peek', icon: '🙈', title: 'Peekaboo', color: '#ffb3c7', kind: 'peek', cards: ANIMALS },
  { id: 'party', icon: '🎉', title: 'Tap Party', color: '#ffe45c', kind: 'party' },
  { id: 'songs', icon: '🌙', title: 'Lullabies', color: '#9aa8ff', kind: 'songs' },
  { id: 'mix', icon: '🎁', title: 'Surprise!', color: '#ff9e7a', kind: 'mix' },
];
