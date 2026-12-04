// Star Quest reading games for about grade 4: read fast AND understand.
//   Flash Words   – a word flashes, then pick it from look-alikes (word recognition speed)
//   True or Silly – read a sentence and decide fast (reading fluency + thinking)
//   Fill the Gap  – choose the word that fits the sentence (vocabulary in context)
//   Spelling Bee  – hear a word, type it on a letter keyboard (no choices to guess from)
//   Story Time    – read a short story, see words per minute, answer 3 questions (comprehension)
// Content is original. In every multiple-choice item the FIRST option is the right one; the games shuffle them.
const Reading = (() => {
  'use strict';

  // Each set: four words that look alike. One flashes; she picks it.
  const LOOKALIKES = [
    ['through', 'though', 'thought', 'tough'], ['quiet', 'quite', 'quit', 'quilt'], ['except', 'accept', 'expect', 'exempt'],
    ['weather', 'whether', 'wither', 'feather'], ['desert', 'dessert', 'depart', 'deserve'], ['breath', 'breathe', 'bread', 'breadth'],
    ['affect', 'effect', 'afford', 'effort'], ['lose', 'loose', 'lost', 'close'], ['which', 'witch', 'wish', 'watch'],
    ['there', 'their', 'three', 'these'], ['were', 'where', 'wear', 'here'], ['form', 'from', 'farm', 'foam'],
    ['angel', 'angle', 'ankle', 'angry'], ['county', 'country', 'counter', 'contour'], ['diary', 'dairy', 'daily', 'dainty'],
    ['clothes', 'cloths', 'closets', 'closes'], ['picture', 'pitcher', 'pictures', 'pitched'], ['since', 'sense', 'scene', 'science'],
    ['probably', 'problem', 'properly', 'possibly'], ['recent', 'resent', 'record', 'rented'], ['special', 'spiral', 'spinal', 'sprawl'],
    ['famous', 'family', 'familiar', 'famished'], ['journey', 'journal', 'jockey', 'joyful'], ['adventure', 'advantage', 'advance', 'adverb'],
    ['island', 'inland', 'isolate', 'insist'], ['library', 'literary', 'liberty', 'lottery'], ['height', 'weight', 'eight', 'night'],
    ['beautiful', 'bountiful', 'beautify', 'dutiful'], ['surprise', 'surpass', 'supplies', 'sunrise'], ['straight', 'strait', 'strength', 'stretched'],
    ['whole', 'while', 'whale', 'wheel'], ['mountain', 'fountain', 'maintain', 'mounted'], ['thousand', 'thorough', 'thought', 'thrown'],
    ['carefully', 'careful', 'cheerfully', 'colorfully'], ['explore', 'explode', 'explain', 'expire'], ['planet', 'plant', 'planned', 'plane'],
  ];

  const TRUE = [
    'Fish breathe through their gills.', 'The sun rises in the east.', 'A week has seven days.', 'Ice melts when it gets warm.',
    'Bees make honey.', 'Spiders have eight legs.', 'Plants need sunlight to grow.', 'A triangle has three sides.',
    'The moon goes around the Earth.', 'Penguins are birds that cannot fly.', 'Whales are mammals that live in the ocean.',
    'Water turns into ice when it is very cold.', 'Caterpillars turn into butterflies.', 'An hour is longer than a minute.',
    'You can borrow books from a library.', 'Frogs can live in water and on land.', 'Many trees lose their leaves in the fall.',
    'You can see stars at night when the sky is clear.', 'A dictionary tells you what words mean.', 'Clouds are made of tiny drops of water.',
    'Your heart pumps blood around your body.', 'You see lightning before you hear thunder.', 'Camels can walk a long way without water.',
    'Owls usually hunt at night.', 'A magnet can pick up a metal paper clip.', 'A baby cat is called a kitten.',
    'The Pacific is the biggest ocean on Earth.', 'Snakes do not have legs.', 'Twelve is more than ten.', 'Seeds can grow into new plants.',
    'Elephants are much bigger than mice.', 'Bread is made from flour.', 'Doctors help sick people get better.',
    'A kangaroo carries its baby in a pouch.', 'Your lungs help you breathe.', 'Half of ten is five.', 'Sharks live in the sea.',
    'The Earth goes around the sun.', 'A desert gets very little rain.', 'Chickens lay eggs.', 'Winter is usually colder than summer.',
    'Paper is made from trees.', 'A year has twelve months.', 'Squirrels bury nuts to eat later.', 'Most people have ten fingers.',
  ];
  const SILLY = [
    'Fish ride bicycles to school.', 'The sun is made of ice cream.', 'A week has ten days.', 'Snow is hot.',
    'Cows lay eggs in nests at the top of trees.', 'Pencils grow on carrot plants.', 'A spider has two legs.', 'Ice is warmer than boiling water.',
    'People wear shoes on their hands.', 'Mice are bigger than elephants.', 'Books can sing songs all by themselves.', 'A square has five sides.',
    'Trees walk to the river to get a drink.', 'Rain falls up into the sky.', 'Dogs say moo when they are happy.', 'A minute is longer than an hour.',
    'Penguins live in hot, sandy deserts.', 'Water is completely dry.', 'Rocks are as soft as pillows.', 'Bananas are blue and square.',
    'You hear sounds with your elbows.', 'A bicycle has nine wheels.', 'Clouds are made of cotton candy.', 'Three is bigger than eight.',
    'The ocean is full of orange juice.', 'Grass grows on the ceiling of most houses.', 'Fire feels cold when you touch it.',
    'A horse can fit inside a teacup.', 'Shoes eat breakfast every morning.', 'Winter is the hottest season.', 'Turtles run faster than cars.',
    'A baby dog is called a kitten.', 'Your nose is on the back of your head.', 'Chairs grow from seeds in the garden.',
    'Snakes have long, furry legs.', 'People breathe water instead of air.', 'Plants grow best in a dark box with no water.',
    'Half of ten is seven.', 'The moon is a giant pancake.', 'Fish climb trees to sleep at night.', 'A year has two months.',
    'Teachers live inside pencil cases.', 'Cats bark at the mailman every morning.', 'Ice cubes are hot enough to cook an egg.',
  ];

  // [sentence with ___, right word, wrong, wrong]
  const GAPS = [
    ['We used a ___ to see the tiny cells up close.', 'microscope', 'telescope', 'megaphone'],
    ['The desert is very ___ because it hardly ever rains.', 'dry', 'damp', 'crowded'],
    ['She was so ___ that she ate two plates of pasta.', 'hungry', 'sleepy', 'careful'],
    ['The ___ swam in a big circle around the boat.', 'dolphin', 'eagle', 'camel'],
    ['Please ___ the plants so they don\'t dry out.', 'water', 'paint', 'fold'],
    ['The old bridge was not ___, so nobody was allowed to cross it.', 'safe', 'sunny', 'quiet'],
    ['He ___ the ball so hard that it flew over the fence.', 'kicked', 'whispered', 'borrowed'],
    ['We need a ___ to find our way through the forest.', 'map', 'spoon', 'pillow'],
    ['The baby bird was too ___ to fly yet.', 'young', 'tall', 'rich'],
    ['After the race, Maya was out of ___.', 'breath', 'paper', 'sugar'],
    ['The library is a ___ place, so please talk softly.', 'quiet', 'noisy', 'windy'],
    ['A ___ shows the days, weeks and months of the year.', 'calendar', 'compass', 'thermometer'],
    ['The scientist did an ___ to test her idea.', 'experiment', 'umbrella', 'orchestra'],
    ['Our class planted seeds and watched them ___.', 'sprout', 'melt', 'shrink'],
    ['The ___ wrote a book about a brave knight.', 'author', 'dentist', 'goalkeeper'],
    ['It was so ___ outside that we could see our breath.', 'cold', 'bright', 'dusty'],
    ['Lions are ___, which means they eat meat.', 'carnivores', 'herbivores', 'vegetables'],
    ['Cows are ___, which means they eat plants.', 'herbivores', 'carnivores', 'volcanoes'],
    ['I could not ___ which ice cream to choose, so I picked two!', 'decide', 'swallow', 'repair'],
    ['The tired hikers finally ___ the top of the mountain.', 'reached', 'painted', 'forgot'],
    ['Be ___ with the glass vase, because it breaks easily.', 'careful', 'careless', 'cheerful'],
    ['The museum showed ___ dinosaur bones that were millions of years old.', 'ancient', 'brand-new', 'juicy'],
    ['When water boils, it turns into ___.', 'steam', 'sand', 'glass'],
    ['The coach ___ the team for playing their best.', 'praised', 'scolded', 'ignored'],
    ['We wore raincoats because the forecast said it would be ___.', 'rainy', 'sunny', 'silent'],
    ['A ___ is a huge group of stars, like the Milky Way.', 'galaxy', 'puddle', 'village'],
    ['Max felt ___ before his first piano concert.', 'nervous', 'purple', 'hollow'],
    ['The river ___ all the way down to the sea.', 'flows', 'sleeps', 'climbs'],
    ['Grandma tells the most ___ stories; they make everyone laugh.', 'funny', 'boring', 'empty'],
    ['Bats use their ears to find food in the ___.', 'dark', 'soup', 'mailbox'],
    ['The ___ was so tall it seemed to touch the clouds.', 'skyscraper', 'basement', 'doghouse'],
    ['She ___ her friend a letter for her birthday.', 'wrote', 'drank', 'built'],
    ['The puppy was ___ and wanted to play all day.', 'energetic', 'exhausted', 'invisible'],
    ['Earth is the third ___ from the sun.', 'planet', 'ocean', 'country'],
    ['The detective looked for ___ to solve the mystery.', 'clues', 'clouds', 'clocks'],
    ['We ___ the cookies equally, so everyone got three.', 'shared', 'hid', 'burned'],
    ['A ___ protects your head when you ride a bike.', 'helmet', 'mitten', 'scarf'],
    ['The farmer used a ___ to pull the heavy trailer.', 'tractor', 'kite', 'bicycle'],
    ['The snail moved so ___ that it took all day to cross the path.', 'slowly', 'quickly', 'loudly'],
    ['Firefighters ___ people from danger.', 'rescue', 'tickle', 'measure'],
  ];

  // Short stories, about 120 to 150 words. Questions: [question, right answer, wrong, wrong]
  const STORIES = [
    {
      id: 'lighthouse', icon: '🐈', title: 'The Lighthouse Cat',
      text: 'Mina lived with her grandfather in a lighthouse by the sea. Every evening, Grandpa climbed the winding stairs to light the great lamp, and every evening a gray cat named Pebble followed him. One stormy night, the power went out. The lamp went dark, and a fishing boat was still out on the rough waves. Grandpa searched for the emergency lantern, but he could not find it in the dark. Then Mina heard a soft jingle. Pebble had climbed onto a high shelf and was batting at something. It was the lantern! Grandpa lit it quickly and waved it from the window. The boat turned toward the light and came safely into the harbor. The next morning, the fishermen brought Pebble a whole fish as a thank-you present.',
      q: [['Where did Mina live?', 'In a lighthouse by the sea', 'On a fishing boat', 'In a city apartment'],
        ['Why was the fishing boat in danger?', 'The lighthouse went dark in a storm', 'It ran out of fish', 'Pebble was on the boat'],
        ['What does "harbor" mean in this story?', 'A safe place where boats stay', 'A kind of fish', 'A tall tower']],
    },
    {
      id: 'bees', icon: '🐝', title: 'The Secret Life of Honeybees',
      text: 'Honeybees live together in large groups called colonies. One colony can have more than fifty thousand bees! Each bee has a job. The queen lays the eggs. Worker bees collect nectar from flowers, build the wax comb, and keep the hive clean. When a worker bee finds a field full of flowers, she flies back to the hive and does a special dance. The dance shows the other bees which direction to fly and how far to go. Bees turn the nectar into honey and store it in the comb to eat during winter. Bees also help plants. As they move from flower to flower, they carry pollen, which helps plants make fruits and seeds.',
      q: [['What does the queen bee do?', 'She lays the eggs', 'She collects nectar', 'She guards the door'],
        ['Why do worker bees dance?', 'To show other bees where the flowers are', 'To keep warm', 'To scare away birds'],
        ['What is this passage mostly about?', 'How honeybees live and work', 'How to make candles', 'Why flowers are colorful']],
    },
    {
      id: 'race', icon: '🏃', title: 'Leo\'s Big Race',
      text: 'Leo had practiced for weeks for the school fun run. On the day of the race, he lined up at the start with his friends. When the whistle blew, Leo dashed ahead. He ran so fast that by the halfway point his legs felt like jelly. One by one, other runners passed him. Leo wanted to stop. Then he remembered what his coach had said: "Start steady, finish strong." Leo slowed to a pace he could keep, took deep breaths, and kept going. Near the end he still had energy left, so he sped up and passed three runners. He did not win, but he finished faster than ever before. Leo grinned. Next time, he would start steady from the very beginning.',
      q: [['Why did Leo\'s legs feel like jelly?', 'He started too fast', 'He forgot his shoes', 'He fell down'],
        ['What lesson did Leo learn?', 'Keep a steady pace so you can finish strong', 'Always run as fast as you can', 'Races are no fun'],
        ['What does "pace" mean?', 'How fast you move', 'A kind of shoe', 'The finish line']],
    },
    {
      id: 'volcano', icon: '🌋', title: 'The Island That Grew',
      text: 'Far out in the ocean, a brand-new island appeared. It did not float there from somewhere else. It grew! Deep under the sea, melted rock called magma pushed up through a crack in the ocean floor. When the magma reached the cold water, it cooled and hardened into rock. Year after year, more rock piled up until it rose above the waves. At first the island was bare, black rock. Then birds landed on it and left seeds behind. Waves washed up coconuts. Slowly, plants began to grow. Today, scientists visit islands like this one to learn how life arrives in a place where nothing lived before.',
      q: [['What is magma?', 'Melted rock', 'A kind of bird', 'Ocean water'],
        ['How did the first plants reach the island?', 'Birds and waves brought seeds', 'People planted them', 'They grew out of the magma'],
        ['Why do scientists visit the island?', 'To learn how life arrives in a new place', 'To go swimming', 'To dig for gold']],
    },
    {
      id: 'book', icon: '📕', title: 'The Borrowed Book',
      text: 'Aisha borrowed a book from her classmate Sam. It was about dragons, and she loved it. But one afternoon, her little brother spilled juice all over the cover. Aisha\'s stomach dropped. The pages were sticky, and the cover was stained purple. She thought about hiding the book or pretending she had lost it. Instead, she took a deep breath and told Sam the truth the next day. "I\'m really sorry," she said. "I\'ll use my allowance to buy you a new copy." Sam looked surprised, and then he smiled. "Thanks for being honest," he said. "You can keep the sticky one. Let\'s read the new one together."',
      q: [['What happened to the book?', 'Juice was spilled on it', 'It got lost', 'The dog chewed it'],
        ['How did Aisha fix the problem?', 'She told the truth and offered a new copy', 'She hid the book', 'She blamed her brother'],
        ['How did Sam feel about Aisha\'s honesty?', 'Thankful', 'Angry', 'Bored']],
    },
    {
      id: 'winter', icon: '❄️', title: 'Animals in Winter',
      text: 'When winter comes, food becomes hard to find and the temperature drops. Animals have different ways to survive. Some, like many birds and monarch butterflies, migrate. This means they travel to warmer places and come back in the spring. Others, like bears and groundhogs, hibernate. They eat lots of food in the fall, then sleep deeply through the cold months, using their body fat for energy. Some animals stay active all winter. Arctic foxes grow thick white fur that keeps them warm and helps them hide in the snow. Squirrels bury nuts in the fall and dig them up when they get hungry.',
      q: [['What does "migrate" mean?', 'Travel to a warmer place and come back', 'Sleep all winter', 'Grow white fur'],
        ['Where do hibernating bears get energy?', 'From their body fat', 'From the snow', 'From buried nuts'],
        ['How does white fur help an arctic fox?', 'It keeps it warm and helps it hide', 'It helps it swim', 'It makes it run faster']],
    },
    {
      id: 'robot', icon: '🤖', title: 'The Robot Who Wanted to Paint',
      text: 'In a busy factory, a robot named Bolt spent every day tightening screws. Bolt was very good at it. One day, a worker left a box of paints on the floor. During lunch, Bolt picked up a brush. Its first painting was a mess of wobbly lines. The second was a little better. Every lunch break, Bolt practiced. It studied the colors of the sunset through the window and the shapes of the clouds. After many months, Bolt painted a picture of the factory at sunrise that was so beautiful the workers hung it by the front door. "You have a talent!" said the factory owner. Bolt\'s lights blinked happily. It knew the talent had come from practice.',
      q: [['What was Bolt\'s job?', 'Tightening screws', 'Painting walls', 'Cooking lunch'],
        ['How did Bolt get better at painting?', 'By practicing every day', 'By buying a new brush', 'By copying other robots'],
        ['What is the main message of the story?', 'Practice helps you improve', 'Robots cannot paint', 'Factories are noisy']],
    },
    {
      id: 'creek', icon: '🐸', title: 'Saving the Creek',
      text: 'The creek behind Maple Hill School used to be full of frogs, but lately it was full of trash. Plastic bags were caught on branches, and cans sat in the mud. The fourth-grade class decided to help. They made posters asking families to keep the creek clean. On Saturday, twenty students and their parents came with gloves and bags. They collected forty bags of trash in one morning! The class also asked the town to put a trash can near the path. A few weeks later, the students heard a familiar sound coming from the water: croak, croak. The frogs were back.',
      q: [['What was wrong with the creek?', 'It was full of trash', 'It had dried up', 'It was frozen'],
        ['How did the class solve the problem?', 'They cleaned it and asked for a trash can', 'They moved the frogs', 'They built a fence'],
        ['What did the croaking tell the students?', 'The frogs came back to the cleaner creek', 'It was going to rain', 'A car was coming']],
    },
    {
      id: 'kite', icon: '🪁', title: 'Nora\'s Kite',
      text: 'Nora built a kite from paper, sticks and string. She ran across the field, but the kite just bumped along the grass. Her older cousin Theo watched from the fence. "Use the wind," he said. Nora licked her finger and held it up high. One side felt cool. That was where the wind was coming from! She turned so the wind was at her back, let out some string, and gave a gentle tug. The kite leaped into the sky. It climbed higher and higher until it was a tiny red dot. "How did you know what to do?" Theo asked, grinning. "You gave me a hint," said Nora proudly, "but I figured out the wind all by myself."',
      q: [['Why wouldn\'t the kite fly at first?', 'Nora was not using the wind', 'The string broke', 'It was raining'],
        ['How did Nora find out where the wind came from?', 'She held up a wet finger', 'She looked at a map', 'She asked a bird'],
        ['How did Nora feel at the end?', 'Proud', 'Scared', 'Bored']],
    },
    {
      id: 'octopus', icon: '🐙', title: 'The Clever Octopus',
      text: 'An octopus is one of the cleverest animals in the sea. It has eight arms covered in suckers that can taste and feel. An octopus can change the color of its skin in less than a second. It does this to hide from enemies or to sneak up on crabs. Some octopuses can even change the bumps on their skin to look like rocks or seaweed. Octopuses are good at solving puzzles, too. In aquariums, scientists have watched them unscrew jars to reach the food inside. Because an octopus has no bones, it can squeeze through any hole bigger than its beak. That makes it an amazing escape artist!',
      q: [['What can an octopus\'s suckers do?', 'Taste and feel', 'See in the dark', 'Make bubbles'],
        ['Why does an octopus change color?', 'To hide or to sneak up on food', 'Because it is cold', 'To show it is sleepy'],
        ['What does "escape artist" mean here?', 'Someone very good at getting out of places', 'A painter who lives in the sea', 'An animal that draws']],
    },
    {
      id: 'moon', icon: '🌕', title: 'Footprints on the Moon',
      text: 'In 1969, astronauts walked on the Moon for the very first time. They left footprints in the gray, dusty ground. Those footprints are probably still there today! On Earth, wind and rain slowly wipe footprints away. But the Moon has no air, so there is no wind, and there is no rain either. Nothing moves the dust unless a space rock crashes nearby. The Moon is also completely silent. Sound needs air to travel, so the astronauts talked to each other using radios inside their helmets. Someday, new explorers may visit and find those first footprints, still sharp after all these years.',
      q: [['Why are the footprints probably still there?', 'The Moon has no wind or rain', 'Astronauts guard them', 'They were painted on'],
        ['How did the astronauts talk to each other?', 'With radios in their helmets', 'By shouting', 'By writing notes'],
        ['What would happen if you shouted on the Moon without a radio?', 'Nobody would hear you', 'It would echo loudly', 'The dust would blow away']],
    },
    {
      id: 'map', icon: '🗺️', title: 'Grandpa\'s Treasure Map',
      text: 'Grandpa gave Leila and Omar an old map of the backyard. A dotted line started at the back door. "Walk ten steps to the apple tree," Leila read aloud. Under the tree, they found a folded note. It said, "Now find something that tells the time but has no numbers." Omar looked all around the garden. "The sundial!" he shouted. Next to the sundial was a second note: "Look where the water waits for the flowers." The children raced to the watering can and tipped it over. Out fell a small tin box. Inside were two pairs of binoculars and a card that said, "For bird watching with Grandpa. Saturday at sunrise!"',
      q: [['Where did the dotted line on the map start?', 'At the back door', 'At the apple tree', 'At the sundial'],
        ['What "tells the time but has no numbers"?', 'A sundial', 'A watering can', 'A calendar'],
        ['What was the treasure for?', 'Bird watching with Grandpa', 'Buying apples', 'Watering flowers']],
    },
  ];


  // Spelling Bee: grade-4 words with a sentence (___ is the word).
  const SPELL = [
    ['because', 'I wore a coat ___ it was cold.'], ['friend', 'My best ___ sits next to me.'], ['answer', 'Write your ___ on the line.'],
    ['beautiful', 'The garden looks ___ in spring.'], ['different', 'Each snowflake is ___ from the others.'], ['enough', 'Do we have ___ chairs for everyone?'],
    ['favorite', 'Blue is my ___ color.'], ['important', 'Sleep is ___ for a growing brain.'], ['library', 'We borrowed books from the ___.'],
    ['science', 'In ___ class we grew bean plants.'], ['surprise', 'The party was a big ___.'], ['together', 'We built the tower ___.'],
    ['weather', 'The ___ today is sunny and warm.'], ['probably', 'It will ___ rain tomorrow.'], ['answered', 'She ___ every question.'],
    ['believe', 'I ___ you can do it.'], ['caught', 'The keeper ___ the ball.'], ['thought', 'I ___ about the puzzle all day.'],
    ['through', 'The train went ___ the tunnel.'], ['minute', 'Wait one ___, please.'], ['question', 'Raise your hand to ask a ___.'],
    ['special', 'Today is a ___ day.'], ['strength', 'Lifting the box took all my ___.'], ['straight', 'Draw a ___ line with a ruler.'],
    ['travel', 'We will ___ by plane.'], ['unusual', 'We saw an ___ bird with a long tail.'], ['various', 'The shop sells ___ kinds of bread.'],
    ['village', 'The small ___ had one school.'], ['whisper', 'Please ___ in the library.'], ['island', 'The boat sailed to the ___.'],
    ['knowledge', 'Reading gives you ___.'], ['laughed', 'Everyone ___ at the funny joke.'], ['machine', 'The ___ makes ice cream.'],
    ['neighbor', 'Our ___ has a friendly dog.'], ['ocean', 'Whales swim in the ___.'], ['people', 'Many ___ came to the fair.'],
    ['quietly', 'The cat walked ___ across the floor.'], ['rhythm', 'Clap to the ___ of the song.'], ['scissors', 'Cut the paper with ___.'],
    ['tomorrow', 'We have a test ___.'], ['usually', 'I ___ walk to school.'], ['vegetable', 'A carrot is a ___.'],
    ['Wednesday', 'Art class is on ___.'], ['February', 'The shortest month is ___.'], ['restaurant', 'We ate dinner at a ___.'],
    ['necessary', 'A helmet is ___ when you ride a bike.'], ['calendar', 'Mark the date on the ___.'], ['separate', 'Keep the red and blue beads ___.'],
    ['remember', 'I always ___ my homework.'], ['heard', 'I ___ a bird singing.'], ['early', 'We woke up ___ for the trip.'],
    ['learn', 'I love to ___ new things.'], ['written', 'The note was ___ in pencil.'], ['piece', 'May I have a ___ of cake?'],
    ['bicycle', 'She rode her ___ to the park.'], ['adventure', 'The hike was a real ___.'], ['explore', 'Let us ___ the forest.'],
    ['measure', 'Use a ruler to ___ the leaf.'], ['treasure', 'The map showed where the ___ was buried.'], ['instead', 'Let us read ___ of watching TV.'],
  ].map(([w, s]) => [w.toLowerCase(), s]);

  function create(h) {
    const { el, sfx, award, store, speak, rand, shuffle } = h;
    const pick = (a) => a[rand(0, a.length - 1)];

    /* ---------- Flash Words ---------- */
    function startFlash(view) {
      const box = el('div', 'game-card');
      view.append(box);
      const timers = [];
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));
      function intro() {
        box.innerHTML = `<h2>Flash Words ⚡</h2>
          <p class="note">A word flashes for a moment. Read it fast, then tap the same word. Watch out: the others look almost the same!</p>
          <p class="note">20 words. Every right answer makes the flash faster. Best flash: <b>${store.get('flash-best', 0) ? `${store.get('flash-best')} ms` : 'not yet'}</b></p>
          <button class="go-btn">Start ▶</button>`;
        box.querySelector('.go-btn').addEventListener('click', play);
      }
      function play() {
        const ROUNDS = 20, sets = shuffle(LOOKALIKES);
        let r = 0, right = 0, ms = 900, fastest = 0;
        box.innerHTML = `<div class="sg-top"><span class="rd-round"></span><span class="rd-speed"></span></div>
          <div class="fw-word" aria-live="polite"></div><div class="rd-opts"></div><p class="sg-msg"></p>`;
        const word = box.querySelector('.fw-word'), opts = box.querySelector('.rd-opts'), msg = box.querySelector('.sg-msg');
        function round() {
          if (r >= ROUNDS) return done();
          const set = sets[r % sets.length], target = pick(set);
          r++;
          box.querySelector('.rd-round').textContent = `Word ${r} / ${ROUNDS}`;
          box.querySelector('.rd-speed').textContent = `⚡ ${ms} ms`;
          opts.replaceChildren(); msg.textContent = '';
          word.className = 'fw-word'; word.textContent = '+';
          later(() => {
            word.textContent = target; word.className = 'fw-word show';
            later(() => {
              word.textContent = '?'; word.className = 'fw-word mask';
              for (const w of shuffle(set)) {
                const b = el('button', 'rd-opt', w);
                b.dataset.w = w;
                b.addEventListener('click', () => {
                  if (opts.dataset.done) return;
                  opts.dataset.done = '1';
                  if (w === target) {
                    right++; sfx('gem'); b.classList.add('right'); msg.textContent = 'Yes!';
                    fastest = fastest ? Math.min(fastest, ms) : ms;
                    ms = Math.max(200, ms - 60);
                  } else {
                    sfx('wrong'); b.classList.add('wrong'); msg.textContent = `It was "${target}"`;
                    opts.querySelector(`[data-w="${target}"]`).classList.add('right');
                    ms = Math.min(1300, ms + 120);
                  }
                  later(() => { delete opts.dataset.done; round(); }, w === target ? 550 : 1300);
                });
                opts.append(b);
              }
            }, ms);
          }, 600);
        }
        function done() {
          const got = right >= 18 ? 3 : right >= 14 ? 2 : 1;
          award(got, 'Flash Words');
          sfx('win');
          const best = store.get('flash-best', 0);
          if (fastest && (!best || fastest < best)) store.set('flash-best', fastest);
          box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2><p class="result">You read <b>${right}</b> of ${ROUNDS} words right.</p>
            <p class="note">${fastest ? `Your fastest flash: <b>${fastest} ms</b>. That's ${(fastest / 1000).toFixed(2)} seconds!` : 'Keep practising, you\'ll get faster!'}</p>
            <button class="go-btn">Play again ↻</button>`;
          box.querySelector('.go-btn').addEventListener('click', play);
        }
        round();
      }
      intro();
      return () => timers.forEach(clearTimeout);
    }

    /* ---------- True or Silly? ---------- */
    function startTrueSilly(view) {
      const box = el('div', 'game-card');
      view.append(box);
      let tick = 0;
      const timers = [];
      function intro() {
        box.innerHTML = `<h2>True or Silly? ✅</h2>
          <div class="rules"><div><span class="big-icon">✅</span><b>True</b> if it's real</div><div><span class="big-icon">🤪</span><b>Silly</b> if it's nonsense</div></div>
          <p class="note">You have 60 seconds. Read each sentence and decide as fast as you can, but read it all!</p>
          <p class="note">Best: <b>${store.get('ts-best', 0)}</b> right</p>
          <button class="go-btn">Start ▶</button>`;
        box.querySelector('.go-btn').addEventListener('click', play);
      }
      function play() {
        const deck = shuffle([...TRUE.map((s) => [s, true]), ...SILLY.map((s) => [s, false])]);
        let i = 0, right = 0, wrong = 0, locked = false;
        const end = Date.now() + 60000;
        box.innerHTML = `<div class="sg-top"><span class="ts-score"></span><span class="ts-time"></span></div>
          <div class="tbar"><i></i></div>
          <p class="ts-sentence"></p>
          <div class="ts-btns"><button class="ts-btn yes" data-a="1">✅ True</button><button class="ts-btn no" data-a="0">🤪 Silly</button></div>`;
        const sentence = box.querySelector('.ts-sentence'), bar = box.querySelector('.tbar i');
        const score = () => { box.querySelector('.ts-score').textContent = `✅ ${right}   ✗ ${wrong}`; };
        const next = () => { sentence.textContent = deck[i % deck.length][0]; sentence.className = 'ts-sentence show'; locked = false; };
        box.querySelectorAll('.ts-btn').forEach((b) => b.addEventListener('click', () => {
          if (locked) return;
          locked = true;
          const ok = (b.dataset.a === '1') === deck[i % deck.length][1];
          if (ok) { right++; sfx('pick'); sentence.className = 'ts-sentence good'; } else { wrong++; sfx('wrong'); sentence.className = 'ts-sentence oops'; }
          score(); i++;
          timers.push(setTimeout(next, ok ? 200 : 600));
        }));
        score(); next();
        tick = setInterval(() => {
          const left = Math.max(0, end - Date.now());
          box.querySelector('.ts-time').textContent = `⏱️ ${Math.ceil(left / 1000)} s`;
          bar.style.width = `${(left / 60000) * 100}%`;
          if (!left) { clearInterval(tick); done(); }
        }, 200);
        function done() {
          const got = right >= 16 && wrong <= 2 ? 3 : right >= 9 ? 2 : 1;
          award(got, 'True or Silly');
          sfx('win');
          if (right > store.get('ts-best', 0)) store.set('ts-best', right);
          box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2><p class="result"><b>${right}</b> right and <b>${wrong}</b> wrong in 60 seconds.</p>
            <p class="note">${wrong > 3 ? 'Speedy! Next time read the whole sentence before you tap.' : 'Fast reading AND careful thinking!'} Best: ${store.get('ts-best', right)}</p>
            <button class="go-btn">Play again ↻</button>`;
          box.querySelector('.go-btn').addEventListener('click', play);
        }
      }
      intro();
      return () => { clearInterval(tick); timers.forEach(clearTimeout); };
    }

    /* ---------- Fill the Gap ---------- */
    function startGap(view) {
      const box = el('div', 'game-card');
      view.append(box);
      const timers = [];
      function intro() {
        box.innerHTML = `<h2>Fill the Gap 🧩</h2><p class="note">Read the sentence and pick the word that makes sense. 10 sentences.</p>
          <button class="go-btn">Start ▶</button>`;
        box.querySelector('.go-btn').addEventListener('click', play);
      }
      function play() {
        const pool = shuffle(GAPS), items = pool.splice(0, 10);
        let n = 0, firstTry = 0, noCredit = false;
        const t0 = performance.now();
        box.innerHTML = '<div class="sg-top"><span class="rd-round"></span><span class="rd-first"></span></div><p class="gap-sentence"></p><div class="rd-opts"></div><p class="sg-msg"></p>';
        const sentence = box.querySelector('.gap-sentence'), opts = box.querySelector('.rd-opts'), msg = box.querySelector('.sg-msg');
        function round() {
          if (n >= items.length) return done();
          const [s, a, ...wrongs] = items[n];
          n++;
          let first = !noCredit, misses = 0;
          noCredit = false;
          box.querySelector('.rd-round').textContent = `Sentence ${n} / ${items.length}`;
          box.querySelector('.rd-first').textContent = `⭐ ${firstTry}`;
          const [before, after] = s.split('___');
          sentence.replaceChildren(before, el('span', 'gap', '______'), after);
          msg.textContent = '';
          opts.replaceChildren(...shuffle([a, ...wrongs]).map((w) => {
            const b = el('button', 'rd-opt', w);
            b.addEventListener('click', () => {
              if (w === a) {
                if (first) firstTry++;
                sfx('right'); b.classList.add('right');
                sentence.querySelector('.gap').textContent = a; sentence.querySelector('.gap').classList.add('filled');
                opts.querySelectorAll('button').forEach((x) => { x.disabled = true; });
                timers.push(setTimeout(round, 1100));
              } else {
                first = false; sfx('wrong'); b.classList.add('wrong'); b.disabled = true;
                misses++;
                if (misses >= 2) {
                  // Two wrong: no guessing. Swap in a new sentence (this one earns no star).
                  opts.querySelectorAll('button').forEach((x) => { x.disabled = true; });
                  msg.innerHTML = '<b>🙅 No guessing!</b> Here is a new sentence. Read every word first.';
                  if (pool.length) items[n - 1] = pool.shift();
                  noCredit = true;
                  n--;
                  timers.push(setTimeout(round, 2000));
                } else msg.textContent = 'Read it again. Which word makes sense?';
              }
            });
            return b;
          }));
        }
        function done() {
          const secs = Math.round((performance.now() - t0) / 1000);
          const got = firstTry === 10 ? 3 : firstTry >= 8 ? 2 : 1;
          award(got, 'Fill the Gap');
          sfx('win');
          box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2><p class="result"><b>${firstTry}</b> of 10 right the first time, in ${secs} s.</p>
            <p class="note">Clue: read the words around the gap. They tell you what fits!</p><button class="go-btn">Play again ↻</button>`;
          box.querySelector('.go-btn').addEventListener('click', play);
        }
        round();
      }
      intro();
      return () => timers.forEach(clearTimeout);
    }

    /* ---------- Story Time ---------- */
    function startStory(view) {
      const box = el('div', 'game-card story');
      view.append(box);
      const timers = [];
      let tick = 0, pacer = 0;
      const PACES = [[0, 'Off'], [100, '🐢 100'], [130, '🐇 130'], [160, '🚀 160'], [200, '⚡ 200']];
      const bests = () => store.get('story-best', {});
      function list() {
        clearInterval(tick); clearInterval(pacer);
        const b = bests();
        box.innerHTML = `<h2>Story Time 📖</h2><p class="note">Read a short story, then answer 3 questions without looking back.
          Tap any word you don't know to hear it.</p>
          <div class="pace-row"><span>Reading guide:</span>${PACES.map(([v, label]) => `<button class="pace${v === store.get('pace', 0) ? ' on' : ''}" data-pace="${v}">${label}</button>`).join('')}</div>
          <p class="pace-help">The guide lights up each word at a steady speed. Keep your eyes on it! Try a faster one when it feels easy.</p>
          <div class="story-list"></div>`;
        box.querySelectorAll('.pace').forEach((b) => b.addEventListener('click', () => {
          store.set('pace', +b.dataset.pace); sfx('pick');
          box.querySelectorAll('.pace').forEach((x) => x.classList.toggle('on', x === b));
        }));
        const listEl = box.querySelector('.story-list');
        for (const s of STORIES) {
          const it = el('button', 'story-pick');
          it.dataset.story = s.id;
          const best = b[s.id];
          it.append(el('span', 'sp-icon', s.icon), el('span', 'sp-title', s.title),
            el('span', 'sp-best', best ? `${'⭐'.repeat(best.stars)}${best.wpm ? ` · ${best.wpm} words/min` : ''}` : 'New!'));
          it.addEventListener('click', () => read(s));
          listEl.append(it);
        }
      }
      function read(s) {
        const words = s.text.split(/\s+/);
        box.innerHTML = `<div class="sg-top"><span>${s.icon} ${s.title}</span><span class="st-time">⏱️ 0 s</span></div>
          <div class="story-text"></div><button class="go-btn st-done" disabled>Keep reading… 👀</button>`;
        const text = box.querySelector('.story-text');
        words.forEach((w, i) => {
          const sp = el('span', 'w', w);
          sp.addEventListener('click', () => { speak(w.replace(/[^A-Za-z'-]/g, '')); sp.classList.add('heard'); });
          text.append(sp, i < words.length - 1 ? ' ' : '');
        });
        const t0 = Date.now(), doneBtn = box.querySelector('.st-done');
        // Reading guide: light up one word at a time at the chosen speed
        const pace = store.get('pace', 0), spans = [...text.querySelectorAll('.w')];
        if (pace) {
          text.classList.add('paced');
          let at = 0;
          const step = () => {
            if (at > 0) spans[at - 1].classList.replace('on', 'past');
            if (at >= spans.length) { clearInterval(pacer); return; }
            const sp = spans[at++];
            sp.classList.add('on');
            const r = sp.getBoundingClientRect();
            if (r.bottom > innerHeight - 90 || r.top < 0) sp.scrollIntoView({ block: 'center', behavior: 'smooth' });
          };
          step();
          pacer = setInterval(step, 60000 / pace);
        }
        // Nobody reads faster than about 400 words a minute, so the button waits until real reading was possible.
        const minMs = (words.length / 400) * 60000;
        tick = setInterval(() => {
          box.querySelector('.st-time').textContent = `⏱️ ${Math.round((Date.now() - t0) / 1000)} s`;
          if (doneBtn.disabled && Date.now() - t0 >= minMs) { doneBtn.disabled = false; doneBtn.textContent = "I'm done reading ✓"; }
        }, 250);
        doneBtn.addEventListener('click', () => {
          clearInterval(tick); clearInterval(pacer);
          const secs = Math.max(1, (Date.now() - t0) / 1000);
          quiz(s, Math.round(words.length / (secs / 60)));
        });
        scrollTo(0, 0);
      }
      function quiz(s, wpm) {
        let k = 0, right = 0;
        function ask() {
          if (k >= s.q.length) return done();
          const [q, a, ...wrongs] = s.q[k];
          k++;
          box.innerHTML = `<div class="sg-top"><span>${s.icon} ${s.title}</span><span>Question ${k} / ${s.q.length}</span></div>
            <p class="st-q"></p><div class="rd-opts col"></div>`;
          box.querySelector('.st-q').textContent = q;
          const opts = box.querySelector('.rd-opts');
          for (const w of shuffle([a, ...wrongs])) {
            const b = el('button', 'rd-opt', w);
            b.addEventListener('click', () => {
              if (opts.dataset.done) return;
              opts.dataset.done = '1';
              if (w === a) { right++; sfx('right'); b.classList.add('right'); } else {
                sfx('wrong'); b.classList.add('wrong');
                [...opts.children].find((x) => x.textContent === a).classList.add('right');
              }
              timers.push(setTimeout(ask, w === a ? 800 : 1700));
            });
            opts.append(b);
          }
        }
        function done() {
          const got = Math.max(1, right);
          award(got, `Story: ${s.title}`);
          sfx('win');
          const b = bests(), old = b[s.id];
          if (!old || got > old.stars || (got === old.stars && right === 3 && wpm > (old.wpm || 0))) {
            b[s.id] = { stars: got, wpm: right === 3 ? wpm : (old && old.wpm) || 0 };
            store.set('story-best', b);
          }
          const tip = right === 3 ? 'You read it AND remembered it. That\'s real reading power! 💪'
            : wpm > 220 ? 'You read super fast! Slow down a little so the story sticks in your brain.'
              : 'Try reading it again. Picture the story like a movie in your head.';
          box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2>
            <p class="result"><b>${right}</b> of 3 questions right</p>
            <p class="result">Reading speed: <b>${wpm}</b> words per minute</p>
            <p class="note">${tip}</p>
            <div class="jq-row"><button class="go-btn ghost st-again">Read again ↻</button><button class="go-btn st-more">More stories 📚</button></div>`;
          box.querySelector('.st-again').addEventListener('click', () => read(s));
          box.querySelector('.st-more').addEventListener('click', list);
        }
        ask();
      }
      list();
      return () => { clearInterval(tick); clearInterval(pacer); timers.forEach(clearTimeout); if ('speechSynthesis' in window) speechSynthesis.cancel(); };
    }

    /* ---------- Spelling Bee: hear a word, type it (nothing to guess from) ---------- */
    function startSpell(view) {
      const box = el('div', 'game-card sb-card');
      view.append(box);
      const timers = [];
      let onKey = null;
      function intro() {
        box.innerHTML = `<h2>Spelling Bee 🐝</h2>
          <p class="note">Listen to the word, read the sentence, then <b>type</b> it. 10 words.</p>
          <p class="note">🔊 hears it again. 🔤 shows the letters mixed up, but then that word earns no star.
          Two wrong spellings and you get a new word. No guessing!</p>
          <p class="note">Best: <b>${store.get('spell-best', 0)}</b> / 10</p><button class="go-btn">Start ▶</button>`;
        box.querySelector('.go-btn').addEventListener('click', play);
      }
      function play() {
        const pool = shuffle(SPELL);
        let n = 0, first = 0;
        box.innerHTML = `<div class="sg-top"><span class="sb-round"></span><span class="sb-first"></span></div>
          <p class="sb-sentence"></p>
          <div class="sb-tools"><button class="sb-hear">🔊 Hear it</button><button class="sb-mix">🔤 Mixed-up letters</button></div>
          <p class="sb-letters" hidden></p>
          <div class="sb-typed"></div>
          <div class="sb-keys">${['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((r, i) => `<div>${[...r].map((c) => `<button data-k="${c}">${c}</button>`).join('')}${i === 2 ? '<button data-k="back" class="wide" aria-label="Delete">⌫</button>' : ''}</div>`).join('')}
          <div><button data-k="ok" class="ok">Check ✓</button></div></div>
          <p class="sg-msg sb-msg"></p>`;
        const $b = (s) => box.querySelector(s);
        let word = '', said = '', typed = '', misses = 0, credit = true, busy = false;
        const draw = () => {
          $b('.sb-typed').innerHTML = [...word].map((_, i) => `<span class="${i === typed.length ? 'cur' : ''}">${typed[i] || ''}</span>`).join('')
            + (typed.length > word.length ? `<span class="extra">${typed.slice(word.length)}</span>` : '');
        };
        const hear = () => speak(said);
        function next(swap) {
          const [w, s] = pool.shift() || pick(SPELL);
          word = w; said = `${w}. ${s.replace('___', w)} ${w}.`;
          typed = ''; misses = 0; credit = !swap; busy = false;
          if (!swap) n++;
          $b('.sb-round').textContent = `Word ${n} / 10`;
          $b('.sb-first').textContent = `⭐ ${first}`;
          $b('.sb-sentence').textContent = s.replace('___', '_'.repeat(Math.max(4, w.length)));
          const mixed = shuffle([...w]).join('');
          $b('.sb-letters').textContent = (mixed === w ? [...w].reverse().join('') : mixed).toUpperCase().split('').join(' ');
          $b('.sb-letters').hidden = true;
          $b('.sb-mix').disabled = false;
          if (!swap) $b('.sb-msg').textContent = 'Listen, then spell it.';
          box.__sb = { word }; // for tests
          draw();
          timers.push(setTimeout(hear, 350));
        }
        function check() {
          if (busy || !typed) return;
          if (typed === word) {
            busy = true;
            if (credit && misses === 0) first++;
            sfx('right');
            $b('.sb-typed').classList.add('right');
            $b('.sb-msg').textContent = `Yes! ${word.toUpperCase()} ✨`;
            timers.push(setTimeout(() => { $b('.sb-typed').classList.remove('right'); if (n >= 10) done(); else next(false); }, 1300));
            return;
          }
          misses++; sfx('wrong');
          const t = $b('.sb-typed'); t.classList.remove('wrong'); void t.offsetWidth; t.classList.add('wrong');
          if (misses >= 2) {
            busy = true;
            $b('.sb-msg').innerHTML = `<b>🙅 No guessing!</b> It was spelled <b>${word.toUpperCase()}</b>. Here is a new word. Listen to every sound.`;
            timers.push(setTimeout(() => next(true), 3200));
          } else {
            $b('.sb-msg').textContent = 'Not quite. Say it slowly in your head, sound by sound. 🔍';
            typed = ''; draw();
          }
        }
        function key(k) {
          if (busy) return;
          if (k === 'back') typed = typed.slice(0, -1);
          else if (k === 'ok') return check();
          else if (typed.length < word.length + 3) { typed += k; sfx('tick'); }
          draw();
        }
        box.querySelectorAll('.sb-keys button').forEach((b) => b.addEventListener('click', () => key(b.dataset.k)));
        $b('.sb-hear').addEventListener('click', hear);
        $b('.sb-mix').addEventListener('click', () => { credit = false; $b('.sb-letters').hidden = false; $b('.sb-mix').disabled = true; });
        onKey = (e) => {
          if (e.key === 'Enter') key('ok');
          else if (e.key === 'Backspace') key('back');
          else if (/^[a-z]$/i.test(e.key)) key(e.key.toLowerCase());
          else return;
          e.preventDefault();
        };
        addEventListener('keydown', onKey);
        function done() {
          removeEventListener('keydown', onKey); onKey = null;
          const got = first >= 9 ? 3 : first >= 6 ? 2 : 1;
          award(got, 'Spelling Bee'); sfx('win');
          if (first > store.get('spell-best', 0)) store.set('spell-best', first);
          box.innerHTML = `<h2>${'⭐'.repeat(got)}</h2><p class="result"><b>${first}</b> of 10 spelled right first time.</p>
            <p class="note">${first === 10 ? 'Perfect spelling! Queen Bee! 👑🐝' : 'Tricky words get easier every time you practise them.'}</p><button class="go-btn">Play again ↻</button>`;
          box.querySelector('.go-btn').addEventListener('click', play);
        }
        next(false);
      }
      intro();
      return () => { timers.forEach(clearTimeout); if (onKey) removeEventListener('keydown', onKey); if ('speechSynthesis' in window) speechSynthesis.cancel(); };
    }

    return [
      { id: 'flash', group: 'Reading', icon: '⚡', title: 'Flash Words', skill: 'Read faster', color: '#ffe066', blurb: 'A word flashes. Catch it before it\'s gone!', start: startFlash },
      { id: 'truesilly', group: 'Reading', icon: '✅', title: 'True or Silly?', skill: 'Read and think fast', color: '#b8f0c8', blurb: 'Read a sentence: is it true or silly? 60 seconds!', start: startTrueSilly },
      { id: 'gap', group: 'Reading', icon: '🧩', title: 'Fill the Gap', skill: 'Word meaning', color: '#ffc8dd', blurb: 'Pick the word that makes the sentence work', start: startGap },
      { id: 'spell', group: 'Reading', icon: '🐝', title: 'Spelling Bee', skill: 'Spelling', color: '#fff3b0', blurb: 'Hear a word and type it. No choices, no guessing!', start: startSpell },
      { id: 'story', group: 'Reading', icon: '📖', title: 'Story Time', skill: 'Understanding', color: '#bde0fe', blurb: 'Read a short story, check your speed, answer 3 questions', start: startStory },
    ];
  }

  return { create, LOOKALIKES, TRUE, SILLY, GAPS, STORIES, SPELL };
})();
