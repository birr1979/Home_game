// Question bank for Maki (about grade 4). Questions without choices (no `c`) are typed on a number pad.
// Used by Jump Quest (Library Land) and the Pocket Town room locks. Choice lists: the first option is right.
'use strict';

const QBank = (() => {
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[rand(0, a.length - 1)];

  // Word meanings, opposites and sound-alikes. [word, right, wrong, wrong]
  const SAME = [
    ['big', 'huge', 'tiny', 'slow'], ['happy', 'glad', 'grumpy', 'tired'], ['fast', 'quick', 'late', 'heavy'],
    ['small', 'tiny', 'giant', 'loud'], ['begin', 'start', 'finish', 'forget'], ['shout', 'yell', 'whisper', 'sleep'],
    ['brave', 'bold', 'afraid', 'sleepy'], ['smart', 'clever', 'silly', 'sticky'], ['scared', 'afraid', 'calm', 'proud'],
    ['quiet', 'silent', 'noisy', 'bright'], ['difficult', 'hard', 'easy', 'soft'], ['enormous', 'gigantic', 'little', 'narrow'],
    ['gift', 'present', 'problem', 'pocket'], ['finish', 'end', 'begin', 'enjoy'], ['stare', 'gaze', 'blink', 'shout'],
    ['giggle', 'laugh', 'cry', 'yawn'], ['damp', 'wet', 'dry', 'warm'], ['repair', 'fix', 'break', 'paint'],
  ];
  const OPPOSITE = [
    ['hot', 'cold', 'warm', 'spicy'], ['early', 'late', 'soon', 'first'], ['empty', 'full', 'open', 'clean'],
    ['always', 'never', 'often', 'sometimes'], ['ancient', 'modern', 'old', 'broken'], ['float', 'sink', 'swim', 'drift'],
    ['rough', 'smooth', 'bumpy', 'hard'], ['shallow', 'deep', 'wet', 'low'], ['generous', 'selfish', 'kind', 'rich'],
    ['arrive', 'leave', 'come', 'wait'], ['victory', 'defeat', 'prize', 'game'], ['whisper', 'shout', 'talk', 'listen'],
    ['increase', 'decrease', 'grow', 'add'], ['borrow', 'lend', 'take', 'keep'], ['wide', 'narrow', 'long', 'tall'],
    ['brave', 'cowardly', 'strong', 'bold'], ['noisy', 'quiet', 'loud', 'busy'], ['entrance', 'exit', 'door', 'hallway'],
  ];
  const SOUNDALIKE = [
    ['I can ___ the ocean waves.', 'hear', 'here'], ['They forgot ___ lunch boxes.', 'their', 'there', 'they\'re'],
    ['We ate ___ cookies each.', 'two', 'too', 'to'], ['Put the book over ___.', 'there', 'their', 'they\'re'],
    ['I want to come ___!', 'too', 'two', 'to'], ['We waited for an ___.', 'hour', 'our'],
    ['Can you ___ a letter to Grandma?', 'write', 'right'], ['I ___ the answer!', 'know', 'no'],
    ['Please ___ for me at the gate.', 'wait', 'weight'], ['The dog wagged ___ tail.', 'its', 'it\'s'],
    ['I bought a ___ of shoes.', 'pair', 'pear'], ['The ___ is shining brightly.', 'sun', 'son'],
    ['She ___ a blue dress to the party.', 'wore', 'war'], ['The wind ___ the leaves away.', 'blew', 'blue'],
    ['We saw a ___ in the forest.', 'deer', 'dear'], ['I ___ a great book yesterday.', 'read', 'red'],
  ];

  function words() {
    const kind = rand(0, 2);
    if (kind === 0) { const [w, ok, ...no] = pick(SAME); return { q: `Which word means the same as "${w}"?`, a: ok, c: shuffle([ok, ...no]) }; }
    if (kind === 1) { const [w, ok, ...no] = pick(OPPOSITE); return { q: `What is the opposite of "${w}"?`, a: ok, c: shuffle([ok, ...no]) }; }
    const [q, ok, ...no] = pick(SOUNDALIKE);
    return { q, a: ok, c: shuffle([ok, ...no]) };
  }

  const NAMES = ['Lily', 'Sam', 'Zara', 'Leo', 'Mia', 'Omar', 'Ava', 'Noah'];
  const THINGS = [['stickers', 'sticker'], ['marbles', 'marble'], ['cupcakes', 'cupcake'], ['shells', 'shell'], ['books', 'book']];
  function maths() {
    switch (rand(0, 5)) {
      case 0: { const a = rand(120, 650), b = rand(105, 340); return { q: `${a} + ${b} = ?`, a: String(a + b) }; }
      case 1: { const a = rand(300, 900), b = rand(105, a - 50); return { q: `${a} − ${b} = ?`, a: String(a - b) }; }
      case 2: { const a = rand(3, 12), b = rand(3, 12); return { q: `${a} × ${b} = ?`, a: String(a * b) }; }
      case 3: { const b = rand(2, 10), a = b * rand(2, 10); return { q: `${a} ÷ ${b} = ?`, a: String(a / b) }; }
      case 4: {
        const n = pick(NAMES), [things] = pick(THINGS), bags = rand(3, 9), each = rand(4, 12);
        return { q: `${n} has ${bags} bags with ${each} ${things} in each bag. How many ${things} altogether?`, a: String(bags * each) };
      }
      default: {
        const n = pick(NAMES), [things] = pick(THINGS), friends = rand(2, 8), each = rand(3, 9), total = friends * each;
        return { q: `${n} shares ${total} ${things} equally among ${friends} friends. How many does each friend get?`, a: String(each) };
      }
    }
  }

  // Mixed: half maths (typed), half words (choices)
  const maki = () => (Math.random() < 0.5 ? maths() : words());

  return { words, maths, maki, SAME, OPPOSITE, SOUNDALIKE, shuffle, rand, pick };
})();
