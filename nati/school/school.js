// School Fun (Nati): grade 6, 7 and 8 maths and science, plus Spanish (words, football Spanish, numbers,
// phrases and a listening game). Uses Arena (shared/arena.js) and the no-guessing Ask box (shared/ask.js).
// Maths is made fresh every time (typed answers where they are whole numbers, choices otherwise).
// In fact lists the FIRST answer is right; questions shuffle the choices.
'use strict';

const SchoolBank = (() => {
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[rand(0, a.length - 1)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const neg = (n) => (n < 0 ? `−${-n}` : String(n));
  const choice = (q, a, wrong, topic) => ({ q, a: String(a), c: shuffle([String(a), ...[...new Set(wrong.map(String))].filter((w) => w !== String(a)).slice(0, 3)]), topic });
  const typed = (q, a, topic) => ({ q, a: String(a), topic });

  const MATH = {
    6: [
      () => { const p = pick([10, 20, 25, 50, 75]), n = pick([20, 40, 60, 80, 120, 200]); return typed(`What is ${p}% of ${n}?`, (p * n) / 100, 'Percent'); },
      () => { const b = rand(2, 5), g = rand(2, 5), k = rand(2, 6); return typed(`A club has ${b} boys for every ${g} girls. There are ${b * k} boys. How many girls?`, g * k, 'Ratios'); },
      () => { const per = rand(2, 9), n = rand(3, 8); return typed(`${n} bottles cost $${per * n}. How many dollars for 1 bottle?`, per, 'Unit rate'); },
      () => { const a = rand(2, 9), b = rand(2, 9), c = rand(2, 9); return typed(`${a} + ${b} × ${c} = ?`, a + b * c, 'Order of operations'); },
      () => { const a = rand(3, 9), b = rand(1, a - 1), c = rand(2, 6); return typed(`(${a} − ${b}) × ${c} = ?`, (a - b) * c, 'Order of operations'); },
      () => { const g = rand(2, 9), x = rand(2, 5), y = pick([2, 3, 5, 7].filter((v) => gcd(v, x) === 1 && v !== x)); return typed(`What is the greatest common factor of ${g * x} and ${g * y}?`, g, 'Factors'); },
      () => { const n = rand(3, 5), m = rand(4, 12), vals = Array.from({ length: n }, () => rand(m - 4, m + 4)); const s = vals.reduce((x, y) => x + y, 0); vals[n - 1] += (n - (s % n)) % n; return typed(`What is the mean (average) of ${vals.join(', ')}?`, vals.reduce((x, y) => x + y, 0) / n, 'Statistics'); },
      () => { const b = rand(2, 12) * 2, h = rand(3, 12); return typed(`A triangle has base ${b} cm and height ${h} cm. What is its area in cm²?`, (b * h) / 2, 'Area'); },
      () => { const n = rand(2, 12); return typed(`${n}² = ?`, n * n, 'Exponents'); },
      () => { const d = pick([2, 4, 5]), n = rand(1, d - 1); return choice(`Which decimal equals ${n}/${d}?`, n / d, [n / d + 0.1, (n + 1) / (d + 1), n / (d * 2)].map((x) => +x.toFixed(2)), 'Fractions'); },
    ],
    7: [
      () => { const a = -rand(2, 12), b = rand(2, 15); return choice(`${neg(a)} + ${b} = ?`, neg(a + b), [neg(-(a + b)), neg(a - b), neg(b - a + 2)], 'Integers'); },
      () => { const a = -rand(2, 9), b = rand(2, 9); return choice(`${neg(a)} × ${b} = ?`, neg(a * b), [neg(-a * b), neg(a + b), neg(a * b - 1)], 'Integers'); },
      () => { const x = rand(2, 12), a = rand(2, 9), b = rand(1, 20); return typed(`${a}x + ${b} = ${a * x + b}. What is x?`, x, 'Equations'); },
      () => { const p = pick([10, 20, 25, 50]), price = pick([20, 40, 60, 80, 100]); return typed(`A $${price} shirt is ${p}% off. What is the new price in dollars?`, price - (price * p) / 100, 'Percent'); },
      () => { const k = rand(2, 6), a = rand(2, 9), b = rand(2, 9); return typed(`x ÷ ${a} = ${b * k} ÷ ${b}. What is x?`, a * k, 'Proportions'); },
      () => { const r = rand(2, 6), b = rand(2, 8); return choice(`A bag has ${r} red and ${b} blue marbles. What is the chance of picking red?`, `${r}/${r + b}`, [`${b}/${r + b}`, `${r}/${b}`, `1/${r}`], 'Probability'); },
      () => { const a = rand(20, 150); return typed(`Two angles make a straight line (180°). One is ${a}°. What is the other, in degrees?`, 180 - a, 'Angles'); },
      () => { const r = rand(2, 9); return choice(`A circle has radius ${r}. About how long is its circumference? (use π ≈ 3.14)`, (2 * 3.14 * r).toFixed(2), [(3.14 * r).toFixed(2), (3.14 * r * r).toFixed(2), (2 * 3.14 * r + 1).toFixed(2)], 'Circles'); },
      () => { const h = rand(2, 6), sp = rand(40, 70); return typed(`A train goes ${sp} km per hour for ${h} hours. How many km?`, sp * h, 'Rates'); },
    ],
    8: [
      () => { const b = pick([2, 3, 10]), e = b === 2 ? rand(3, 8) : b === 3 ? rand(2, 4) : rand(2, 5); return typed(`${b}^${e} = ? (${b} to the power ${e})`, b ** e, 'Exponents'); },
      () => { const n = rand(4, 15); return typed(`√${n * n} = ?`, n, 'Square roots'); },
      () => { const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15]]), k = rand(1, 2); return typed(`A right triangle has legs ${a * k} and ${b * k}. How long is the hypotenuse?`, c * k, 'Pythagoras'); },
      () => { const m = rand(1, 6), x1 = rand(0, 4), y1 = rand(0, 6), dx = rand(1, 4); return typed(`What is the slope of the line through (${x1}, ${y1}) and (${x1 + dx}, ${y1 + m * dx})?`, m, 'Slope'); },
      () => { const x = rand(2, 12), a = rand(4, 9), c = rand(1, a - 1), b = rand(1, 15); return typed(`${a}x − ${b} = ${c}x + ${(a - c) * x - b}. What is x?`, x, 'Equations'); },
      () => { const m = rand(2, 9), e = rand(2, 5), n = m * 10 ** e + (Math.random() < 0.5 ? 0 : 5 * 10 ** (e - 1)); const lead = (n / 10 ** e).toString(); return choice(`What is ${n.toLocaleString('en-US')} in scientific notation?`, `${lead} × 10^${e}`, [`${lead} × 10^${e + 1}`, `${lead} × 10^${e + 2}`, `${lead} × 10^${e - 1}`], 'Scientific notation'); },
      () => { const m = rand(2, 7), c = rand(1, 10), x = rand(1, 8); return typed(`y = ${m}x + ${c}. What is y when x = ${x}?`, m * x + c, 'Functions'); },
      () => { const l = rand(2, 9), w = rand(2, 9), h = rand(2, 9); return typed(`A box is ${l} × ${w} × ${h} cm. What is its volume in cm³?`, l * w * h, 'Volume'); },
      () => { const a = rand(2, 5); return choice(`Which is equal to x^${a} × x^${a + 1}?`, `x^${2 * a + 1}`, [`x^${a * (a + 1)}`, `x^${a}`, `2x^${2 * a + 1}`], 'Exponent rules'); },
    ],
  };

  // [question, right, wrong, wrong]
  const SCIENCE = {
    6: [
      ['What causes day and night on Earth?', 'Earth spinning on its axis', 'Earth going around the Sun', 'The Moon blocking the Sun'],
      ['What causes the seasons?', 'The tilt of Earth\'s axis', 'Earth\'s distance from the Sun changing a lot', 'The Moon\'s phases'],
      ['What are the three main types of rock?', 'Igneous, sedimentary and metamorphic', 'Hard, soft and medium', 'Lava, sand and clay'],
      ['Which layer of Earth do we live on?', 'The crust', 'The mantle', 'The core'],
      ['What is the water cycle step where water vapor turns into droplets?', 'Condensation', 'Evaporation', 'Precipitation'],
      ['What is the basic unit of all living things?', 'The cell', 'The atom', 'The organ'],
      ['Which part of a plant cell makes food from sunlight?', 'Chloroplast', 'Nucleus', 'Cell wall'],
      ['What is weather measured with a barometer?', 'Air pressure', 'Temperature', 'Wind speed'],
      ['Which planet is the largest in our solar system?', 'Jupiter', 'Saturn', 'Earth'],
      ['What keeps the planets in orbit around the Sun?', 'Gravity', 'Magnetism', 'Wind'],
      ['What do we call energy from the Sun?', 'Solar energy', 'Wind energy', 'Nuclear energy'],
      ['Plates of Earth\'s crust moving can cause…', 'Earthquakes', 'Rainbows', 'Tides'],
    ],
    7: [
      ['What is the "control center" of a cell?', 'The nucleus', 'The membrane', 'The cytoplasm'],
      ['Which organelle is the powerhouse of the cell?', 'Mitochondria', 'Ribosome', 'Vacuole'],
      ['What process do plants use to make food?', 'Photosynthesis', 'Digestion', 'Respiration'],
      ['What gas do plants take in for photosynthesis?', 'Carbon dioxide', 'Oxygen', 'Nitrogen'],
      ['DNA is found mainly in the…', 'Nucleus', 'Cell wall', 'Stomach'],
      ['An animal that eats only plants is a…', 'Herbivore', 'Carnivore', 'Omnivore'],
      ['In a food chain, plants are called…', 'Producers', 'Consumers', 'Decomposers'],
      ['What is everything made of?', 'Atoms', 'Cells', 'Light'],
      ['Water boils at what temperature (at sea level)?', '100 °C', '50 °C', '212 °C'],
      ['Salt dissolving in water is a…', 'Mixture (solution)', 'New element', 'Gas'],
      ['Which system carries blood around the body?', 'Circulatory system', 'Digestive system', 'Nervous system'],
      ['Traits passed from parents to children are carried by…', 'Genes', 'Bones', 'Muscles'],
    ],
    8: [
      ['What is the formula for speed?', 'Distance ÷ time', 'Time ÷ distance', 'Distance × time'],
      ['Newton\'s first law is about…', 'Inertia: things keep doing what they are doing', 'Gravity on the Moon', 'Light and color'],
      ['Force = mass × …', 'Acceleration', 'Speed', 'Volume'],
      ['What is the unit of force?', 'Newton', 'Watt', 'Joule'],
      ['A ball rolling down a hill turns potential energy into…', 'Kinetic energy', 'Sound only', 'Chemical energy'],
      ['What is the center of an atom called?', 'Nucleus', 'Electron', 'Shell'],
      ['Which particle has a negative charge?', 'Electron', 'Proton', 'Neutron'],
      ['The periodic table organizes…', 'Elements', 'Planets', 'Animals'],
      ['H₂O is the formula for…', 'Water', 'Salt', 'Oxygen'],
      ['Sound travels fastest through…', 'Solids', 'Gases', 'Empty space'],
      ['Light travels at about…', '300,000 km per second', '300 km per hour', '3,000 km per second'],
      ['What is a chemical change?', 'A change that makes a new substance, like burning', 'Melting ice', 'Cutting paper'],
    ],
  };

  // Spanish: [spanish, english]
  const WORDS = [
    ['el perro', 'the dog'], ['el gato', 'the cat'], ['la casa', 'the house'], ['la escuela', 'the school'], ['el libro', 'the book'],
    ['el agua', 'the water'], ['la comida', 'the food'], ['el amigo', 'the friend'], ['la familia', 'the family'], ['el hermano', 'the brother'],
    ['la hermana', 'the sister'], ['la madre', 'the mother'], ['el padre', 'the father'], ['rojo', 'red'], ['azul', 'blue'],
    ['verde', 'green'], ['amarillo', 'yellow'], ['negro', 'black'], ['blanco', 'white'], ['grande', 'big'],
    ['pequeño', 'small'], ['feliz', 'happy'], ['triste', 'sad'], ['rápido', 'fast'], ['lento', 'slow'],
    ['comer', 'to eat'], ['beber', 'to drink'], ['correr', 'to run'], ['jugar', 'to play'], ['hablar', 'to speak'],
    ['dormir', 'to sleep'], ['leer', 'to read'], ['escribir', 'to write'], ['hoy', 'today'], ['mañana', 'tomorrow'],
    ['el sol', 'the sun'], ['la luna', 'the moon'], ['la mesa', 'the table'], ['la ventana', 'the window'], ['la puerta', 'the door'],
  ];
  const FUTBOL = [
    ['el fútbol', 'football / soccer'], ['el gol', 'the goal (scored)'], ['la pelota', 'the ball'], ['el portero', 'the goalkeeper'],
    ['el delantero', 'the striker'], ['el defensa', 'the defender'], ['el árbitro', 'the referee'], ['el equipo', 'the team'],
    ['el partido', 'the match'], ['la cancha', 'the pitch / field'], ['el entrenador', 'the coach'], ['la tarjeta roja', 'the red card'],
    ['la tarjeta amarilla', 'the yellow card'], ['el tiro libre', 'the free kick'], ['el saque de esquina', 'the corner kick'],
    ['ganar', 'to win'], ['perder', 'to lose'], ['empatar', 'to draw (tie)'], ['la portería', 'the goal (net)'], ['el penalti', 'the penalty'],
    ['la camiseta', 'the shirt / jersey'], ['el campeón', 'the champion'], ['el aficionado', 'the fan'], ['marcar', 'to score'],
  ];
  const PHRASES = [
    ['Hola', 'Hello'], ['Adiós', 'Goodbye'], ['Buenos días', 'Good morning'], ['Buenas noches', 'Good night'],
    ['¿Cómo estás?', 'How are you?'], ['Estoy bien', 'I am fine'], ['¿Cómo te llamas?', 'What is your name?'], ['Me llamo Nati', 'My name is Nati'],
    ['Por favor', 'Please'], ['Gracias', 'Thank you'], ['De nada', 'You\'re welcome'], ['¿Dónde está el baño?', 'Where is the bathroom?'],
    ['Tengo hambre', 'I am hungry'], ['Me gusta el fútbol', 'I like football'], ['¿Cuántos años tienes?', 'How old are you?'],
    ['No entiendo', 'I don\'t understand'], ['¡Vamos!', 'Let\'s go!'], ['¡Qué golazo!', 'What a great goal!'],
  ];
  const ONES = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince',
    'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco',
    'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
  const TENS = { 30: 'treinta', 40: 'cuarenta', 50: 'cincuenta', 60: 'sesenta', 70: 'setenta', 80: 'ochenta', 90: 'noventa' };
  const numEs = (n) => (n < 30 ? ONES[n] : n === 100 ? 'cien' : n % 10 ? `${TENS[n - (n % 10)]} y ${ONES[n % 10]}` : TENS[n]);

  // Make a choice question from a [es, en] list, either direction.
  function vocab(list, topic) {
    const [es, en] = pick(list), toEn = Math.random() < 0.6;
    const others = shuffle(list.filter((x) => x[0] !== es)).slice(0, 2);
    return toEn
      ? { q: `What does “${es}” mean?`, a: en, c: shuffle([en, ...others.map((x) => x[1])]), topic, say: es }
      : { q: `How do you say “${en}” in Spanish?`, a: es, c: shuffle([es, ...others.map((x) => x[0])]), topic, say: null };
  }

  return {
    math: (g) => pick(MATH[g])(),
    science: (g) => { const [q, a, ...w] = pick(SCIENCE[g]); return { q, a, c: shuffle([a, ...w]), topic: `Grade ${g} science` }; },
    words: () => vocab(WORDS, 'Everyday words'),
    futbol: () => vocab(FUTBOL, 'Fútbol'),
    phrases: () => vocab(PHRASES, 'Phrases'),
    number: () => { const n = rand(11, 100); return { q: `Type this number: “${numEs(n)}”`, a: String(n), topic: 'Números', say: numEs(n) }; },
    listen: () => {
      const [es, en] = pick([...WORDS, ...FUTBOL, ...PHRASES]);
      const others = shuffle([...WORDS, ...FUTBOL, ...PHRASES].filter((x) => x[0] !== es)).slice(0, 2);
      return { q: '🔊 Listen! What does it mean? (tap 🔊 Hear again)', a: en, c: shuffle([en, ...others.map((x) => x[1])]), topic: 'Listening', say: es, hidden: true };
    },
    numEs, MATH, SCIENCE, WORDS, FUTBOL, PHRASES,
  };
})();

// Speak Spanish with a Spanish voice when the device has one.
function speakEs(text) {
  if (!text || !('speechSynthesis' in window)) return;
  try {
    if (localStorage.getItem('nati-muted') === 'true') return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'es-ES'; u.rate = 0.85;
    const v = speechSynthesis.getVoices().find((x) => /^es(-|_)/i.test(x.lang));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (_) {}
}

Arena.start({
  prefix: 'nati',
  appId: 'school',
  kid: { icon: '⚽', name: 'Nati' },
  app: { icon: '🎒', title: 'School Fun' },
  logo: 'School <span>Fun</span>',
  groups: ['Maths Lab', 'Science Lab', '¡Español!'],
  badges: [[5, '🥉', 'Rookie'], [15, '🥈', 'First Team'], [30, '🥇', 'Captain'], [60, '🏆', 'Champion'], [100, '👑', 'Legend']],
  intro: 'For grown-ups: maths for grades 6, 7 and 8 is generated fresh each time; whole-number answers are typed. '
    + 'Spanish has everyday words, football Spanish, phrases, numbers and a listening game (uses the device\'s Spanish voice). Stars are shared with Football Club and Tech Lab.',
  challenges: [
    { id: 'm6', game: 'math6', icon: '🧮', text: 'Get 3 ⭐ in Grade 6 Maths', test: (e) => e.type === 'stars' && e.n >= 3 },
    { id: 'm7', game: 'math7', icon: '📐', text: 'Get 3 ⭐ in Grade 7 Maths', test: (e) => e.type === 'stars' && e.n >= 3 },
    { id: 'm8', game: 'math8', icon: '📈', text: 'Get 2+ ⭐ in Grade 8 Maths', test: (e) => e.type === 'stars' && e.n >= 2 },
    { id: 'sci', game: 'sci7', icon: '🔬', text: 'Get 3 ⭐ in Grade 7 Science', test: (e) => e.type === 'stars' && e.n >= 3 },
    { id: 'sci8', game: 'sci8', icon: '⚡', text: 'Get 2+ ⭐ in Grade 8 Science', test: (e) => e.type === 'stars' && e.n >= 2 },
    { id: 'es-w', game: 'es-words', icon: '🇪🇸', text: 'Get 3 ⭐ in Spanish Words', test: (e) => e.type === 'stars' && e.n >= 3 },
    { id: 'es-f', game: 'es-futbol', icon: '⚽', text: 'Get 3 ⭐ in Fútbol en Español', test: (e) => e.type === 'stars' && e.n >= 3 },
    { id: 'es-n', game: 'es-numbers', icon: '🔢', text: 'Get 3 ⭐ in Números', test: (e) => e.type === 'stars' && e.n >= 3 },
    { id: 'es-l', game: 'es-listen', icon: '👂', text: 'Get 2+ ⭐ in Listen & Choose', test: (e) => e.type === 'stars' && e.n >= 2 },
  ],
  games(h) {
    const { el, quizRound } = h;
    const star10 = (f) => (f >= 9 ? 3 : f >= 6 ? 2 : 1);
    // A quiz round that also speaks the Spanish word and offers "Hear again".
    function spanish(view, opts) {
      let last = null;
      const stop = quizRound(view, { ...opts, next: () => { const q = opts.next(); last = q.say; if (q.say) setTimeout(() => speakEs(q.say), 250); return q; } });
      const again = el('button', 'es-hear', '🔊 Hear again');
      again.addEventListener('click', () => speakEs(last));
      view.append(again);
      window.__school = { last: () => last };
      return () => { stop(); if ('speechSynthesis' in window) speechSynthesis.cancel(); };
    }
    const mathGame = (g, icon, color, blurb) => ({
      id: `math${g}`, group: 'Maths Lab', icon, title: `Grade ${g} Maths`, skill: `Grade ${g}`, color, blurb,
      start: (v) => quizRound(v, { title: `Grade ${g} Maths ${icon}`, intro: '10 problems, made fresh every time. Work it out first, then type the answer (or choose). No guessing!', count: 10, label: 'Problem', next: () => SchoolBank.math(g), starsFor: star10, bestKey: `math${g}-best` }),
    });
    const sciGame = (g, icon, color, blurb) => ({
      id: `sci${g}`, group: 'Science Lab', icon, title: `Grade ${g} Science`, skill: `Grade ${g}`, color, blurb,
      start: (v) => quizRound(v, { title: `Grade ${g} Science ${icon}`, intro: '10 questions. Read every answer before you choose. No guessing!', count: 10, label: 'Question', next: () => SchoolBank.science(g), starsFor: star10, bestKey: `sci${g}-best` }),
    });
    return [
      mathGame(6, '🧮', '#ffe066', 'Percent, ratios, order of operations, area, factors'),
      mathGame(7, '📐', '#ffd6a5', 'Integers, equations, discounts, probability, circles'),
      mathGame(8, '📈', '#ffc8dd', 'Exponents, roots, Pythagoras, slope, functions'),
      sciGame(6, '🌍', '#bde0fe', 'Earth, space, weather, rocks, cells'),
      sciGame(7, '🔬', '#b8f0c8', 'Cells, plants, food chains, atoms, the body'),
      sciGame(8, '⚡', '#d0f4de', 'Forces, motion, energy, atoms, light and sound'),
      { id: 'es-words', group: '¡Español!', icon: '🇪🇸', title: 'Spanish Words', skill: 'Vocabulario', color: '#ffe066', blurb: 'Animals, family, colors, verbs and more',
        start: (v) => spanish(v, { title: 'Spanish Words 🇪🇸', intro: '10 words. Listen to the Spanish, then choose. ¡Vamos!', count: 10, label: 'Palabra', next: SchoolBank.words, starsFor: star10, bestKey: 'es-words-best', go: '¡Vamos! ▶' }) },
      { id: 'es-futbol', group: '¡Español!', icon: '⚽', title: 'Fútbol en Español', skill: 'Football Spanish', color: '#b8f0c8', blurb: 'Portero, delantero, ¡GOL! Talk football in Spanish',
        start: (v) => spanish(v, { title: 'Fútbol en Español ⚽', intro: '10 football words, like a Spanish commentator. ¡Golazo!', count: 10, label: 'Palabra', next: SchoolBank.futbol, starsFor: star10, bestKey: 'es-futbol-best', go: '¡Vamos! ▶' }) },
      { id: 'es-phrases', group: '¡Español!', icon: '💬', title: 'Phrases', skill: 'Frases', color: '#ffc8dd', blurb: 'Hola, ¿cómo estás?, me gusta el fútbol…',
        start: (v) => spanish(v, { title: 'Spanish Phrases 💬', intro: '10 useful phrases for talking to people.', count: 10, label: 'Frase', next: SchoolBank.phrases, starsFor: star10, bestKey: 'es-phrases-best', go: '¡Vamos! ▶' }) },
      { id: 'es-numbers', group: '¡Español!', icon: '🔢', title: 'Números', skill: 'Numbers 11–100', color: '#bde0fe', blurb: 'Read (and hear) the Spanish number, type it in digits',
        start: (v) => spanish(v, { title: 'Números 🔢', intro: 'Read the number in Spanish and type it with digits. Treinta y siete → 37.', count: 10, label: 'Número', next: SchoolBank.number, starsFor: star10, bestKey: 'es-numbers-best', go: '¡Vamos! ▶' }) },
      { id: 'es-listen', group: '¡Español!', icon: '👂', title: 'Listen & Choose', skill: 'Listening', color: '#d0f4de', blurb: 'Hear a Spanish word, no writing. What does it mean?',
        start: (v) => spanish(v, { title: 'Listen & Choose 👂', intro: 'Turn the sound on! You only HEAR the Spanish. Tap 🔊 Hear again as often as you like.', count: 8, label: 'Escucha', next: SchoolBank.listen, starsFor: (f) => (f >= 7 ? 3 : f >= 5 ? 2 : 1), bestKey: 'es-listen-best', go: '¡Vamos! ▶' }) },
    ];
  },
});
