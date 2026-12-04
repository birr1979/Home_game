// Nati's questions (about age 11, grade 5-6). Choice lists: the FIRST option is right (shuffled when asked).
// Football facts are chosen to stay true: rules, past tournaments, players' countries, stadiums.
// Avoid "which club does X play for" (transfers make it wrong).
'use strict';

const NatiBank = (() => {
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[rand(0, a.length - 1)];

  const FOOTBALL = {
    Rules: [
      ['How many players does each team have on the pitch?', '11', '10', '12'],
      ['How long is a normal professional match (without extra time)?', '90 minutes', '60 minutes', '120 minutes'],
      ['Two yellow cards in one match add up to…', 'A red card', 'A penalty', 'Nothing'],
      ['How far is the penalty spot from the goal line?', '11 metres (12 yards)', '9 metres (10 yards)', '16 metres (18 yards)'],
      ['Who may handle the ball inside their own penalty area?', 'Only the goalkeeper', 'Any defender', 'The captain'],
      ['The ball goes over the sideline. How does play restart?', 'Throw-in', 'Corner kick', 'Goal kick'],
      ['A defender last touches the ball before it goes over their own goal line (no goal). What is given?', 'Corner kick', 'Goal kick', 'Throw-in'],
      ['An attacker last touches the ball before it goes over the goal line (no goal). What is given?', 'Goal kick', 'Corner kick', 'Penalty'],
      ['What is a hat-trick?', 'Three goals by one player in a match', 'Three corners in a row', 'Three saves by a keeper'],
      ['What is a "clean sheet"?', 'Not letting in any goals', 'A match with no cards', 'A brand new kit'],
      ['What does VAR stand for?', 'Video Assistant Referee', 'Very Accurate Replay', 'Video Action Review'],
      ['In a penalty shootout, how many kicks does each team take before sudden death?', '5', '3', '10'],
      ['Can you be offside in your own half?', 'No', 'Yes', 'Only in the last minute'],
      ['Can you be offside straight from a throw-in?', 'No', 'Yes', 'Only goalkeepers can'],
      ['Which card means a player is sent off?', 'Red', 'Yellow', 'Green'],
      ['How many substitutes can a team use in most top leagues today?', '5', '3', '7'],
    ],
    'World Cup': [
      ['Who won the 2022 men\'s World Cup?', 'Argentina', 'France', 'Brazil'],
      ['Where was the 2022 World Cup played?', 'Qatar', 'Russia', 'Brazil'],
      ['Who won the 2018 men\'s World Cup?', 'France', 'Croatia', 'Germany'],
      ['Who won the 2014 men\'s World Cup?', 'Germany', 'Argentina', 'Brazil'],
      ['Who won the 2010 men\'s World Cup?', 'Spain', 'Netherlands', 'Italy'],
      ['Which country has won the most men\'s World Cups?', 'Brazil', 'Germany', 'Italy'],
      ['How many men\'s World Cups has Brazil won?', '5', '4', '6'],
      ['Which countries host the 2026 World Cup?', 'USA, Canada and Mexico', 'Brazil and Argentina', 'England and France'],
      ['How many teams play at the 2026 World Cup?', '48', '32', '64'],
      ['Who scored a hat-trick in the 2022 World Cup final?', 'Kylian Mbappé', 'Lionel Messi', 'Ángel Di María'],
      ['How was the 2022 World Cup final decided?', 'Penalty shootout', 'A golden goal', 'A replay'],
      ['How often is the men\'s World Cup played?', 'Every 4 years', 'Every 2 years', 'Every year'],
      ['Who won Euro 2024?', 'Spain', 'England', 'France'],
      ['Who won the 2023 Women\'s World Cup?', 'Spain', 'England', 'USA'],
    ],
    Players: [
      ['Which country does Lionel Messi play for?', 'Argentina', 'Spain', 'Uruguay'],
      ['Which country does Cristiano Ronaldo play for?', 'Portugal', 'Brazil', 'Spain'],
      ['Which country does Kylian Mbappé play for?', 'France', 'Belgium', 'Cameroon'],
      ['Which country does Erling Haaland play for?', 'Norway', 'Sweden', 'Denmark'],
      ['Which country does Mohamed Salah play for?', 'Egypt', 'Morocco', 'Tunisia'],
      ['Which country does Harry Kane play for?', 'England', 'Scotland', 'Wales'],
      ['Which country does Vinícius Júnior play for?', 'Brazil', 'Portugal', 'Colombia'],
      ['Which country does Luka Modrić play for?', 'Croatia', 'Serbia', 'Slovenia'],
      ['Which country does Son Heung-min play for?', 'South Korea', 'Japan', 'China'],
      ['Which country does Robert Lewandowski play for?', 'Poland', 'Czechia', 'Ukraine'],
      ['Which country does Kevin De Bruyne play for?', 'Belgium', 'Netherlands', 'Germany'],
      ['Which country does Lamine Yamal play for?', 'Spain', 'Portugal', 'Morocco'],
      ['Which country does Jude Bellingham play for?', 'England', 'Ireland', 'USA'],
      ['Which country does Achraf Hakimi play for?', 'Morocco', 'Algeria', 'Spain'],
      ['Which country does Virgil van Dijk play for?', 'Netherlands', 'Belgium', 'Denmark'],
      ['Who has won the most Ballon d\'Or awards?', 'Lionel Messi', 'Cristiano Ronaldo', 'Michel Platini'],
      ['Which shirt number is Cristiano Ronaldo famous for?', '7', '10', '9'],
      ['What position does Erling Haaland play?', 'Striker', 'Goalkeeper', 'Defender'],
      ['What position does Virgil van Dijk play?', 'Centre-back', 'Winger', 'Goalkeeper'],
      ['What position does Thibaut Courtois play?', 'Goalkeeper', 'Striker', 'Midfielder'],
    ],
    'Clubs & Leagues': [
      ['Which stadium is Real Madrid\'s home?', 'Santiago Bernabéu', 'Camp Nou', 'Allianz Arena'],
      ['Which stadium is FC Barcelona\'s home?', 'Camp Nou', 'Anfield', 'San Siro'],
      ['Which stadium is Liverpool\'s home?', 'Anfield', 'Old Trafford', 'Emirates Stadium'],
      ['Which stadium is Manchester United\'s home?', 'Old Trafford', 'Etihad Stadium', 'Anfield'],
      ['Which stadium is Bayern Munich\'s home?', 'Allianz Arena', 'Signal Iduna Park', 'Parc des Princes'],
      ['Which two clubs share the San Siro?', 'AC Milan and Inter', 'Roma and Lazio', 'Juventus and Torino'],
      ['La Liga is the top league of which country?', 'Spain', 'Italy', 'Portugal'],
      ['Serie A is the top league of which country?', 'Italy', 'Spain', 'Brazil'],
      ['The Bundesliga is the top league of which country?', 'Germany', 'Austria', 'Netherlands'],
      ['Ligue 1 is the top league of which country?', 'France', 'Belgium', 'Switzerland'],
      ['Which club has won the most European Cups / Champions Leagues?', 'Real Madrid', 'AC Milan', 'Bayern Munich'],
      ['Which team is nicknamed "The Gunners"?', 'Arsenal', 'Chelsea', 'Everton'],
      ['Which team is nicknamed "The Red Devils"?', 'Manchester United', 'Liverpool', 'Bayern Munich'],
    ],
    'FC Positions': [
      ['In FC games, what does "GK" mean?', 'Goalkeeper', 'Good Kick', 'Game Keeper'],
      ['What does "ST" stand for?', 'Striker', 'Sweeper', 'Stopper'],
      ['What does "CDM" stand for?', 'Central defensive midfielder', 'Centre defender main', 'Corner delivery man'],
      ['What does "CAM" stand for?', 'Central attacking midfielder', 'Captain and manager', 'Centre attacking marker'],
      ['What does "LB" stand for?', 'Left back', 'Long ball', 'Last blocker'],
      ['What does "RW" stand for?', 'Right winger', 'Right wall', 'Rear worker'],
      ['In a 4-3-3 formation, how many defenders are there?', '4', '3', '5'],
      ['In a 4-4-2 formation, how many strikers are there?', '2', '4', '1'],
      ['In a 3-5-2 formation, how many midfielders are there?', '5', '3', '2'],
    ],
  };
  const TOPICS = Object.keys(FOOTBALL);
  function football(topic) {
    const t = topic || pick(TOPICS);
    const [q, ok, ...no] = pick(FOOTBALL[t]);
    return { q, a: ok, c: shuffle([ok, ...no]), topic: t };
  }

  const TECH = [
    ['Which part is the "brain" of a computer?', 'CPU (processor)', 'Monitor', 'Mouse'],
    ['What does RAM do?', 'Holds what the computer is working on right now', 'Prints pages', 'Connects to Wi-Fi'],
    ['Computers store everything using which two digits?', '0 and 1', '1 and 2', '0 and 9'],
    ['How many bits are in one byte?', '8', '2', '16'],
    ['What is an algorithm?', 'Step-by-step instructions to solve a problem', 'A type of robot', 'A computer virus'],
    ['In coding, what is a "bug"?', 'A mistake in the code', 'A tiny robot', 'A fast computer'],
    ['What does a loop do in a program?', 'Repeats instructions', 'Deletes the program', 'Turns the computer off'],
    ['What does "www" stand for in a web address?', 'World Wide Web', 'Wide Web World', 'Web Within Web'],
    ['Who invented the World Wide Web?', 'Tim Berners-Lee', 'Bill Gates', 'Steve Jobs'],
    ['Who is often called the first computer programmer?', 'Ada Lovelace', 'Marie Curie', 'Florence Nightingale'],
    ['What is a pixel?', 'A tiny dot of colour on a screen', 'A small computer', 'A type of cable'],
    ['Which of these is an INPUT device?', 'Keyboard', 'Speaker', 'Printer'],
    ['Which of these is an OUTPUT device?', 'Monitor', 'Microphone', 'Mouse'],
    ['Which is the strongest password?', 'Blue!Tiger7Jumps', 'password', '123456'],
    ['A message says "You won a prize! Type your password here." What is it?', 'Phishing: a trick to steal info', 'A real prize', 'A software update'],
    ['Who should you share your passwords with?', 'Only a parent or guardian', 'Your best friend', 'Anyone who asks nicely'],
    ['How does GPS know where you are?', 'Signals from satellites', 'Asking other phones', 'Measuring the wind'],
    ['What does Wi-Fi use to send data?', 'Radio waves', 'Water pipes', 'Sound you can hear'],
    ['What is "the cloud" in computing?', 'Files stored on computers over the internet', 'Weather data only', 'A white screen saver'],
    ['How does an AI learn to recognise cats?', 'By studying lots of example pictures', 'By eating cat food', 'It already knows at birth'],
    ['What language is used to build web pages?', 'HTML', 'PDF', 'MP3'],
    ['What does a robot use to "feel" or "see" the world?', 'Sensors', 'Batteries', 'Wheels'],
    ['What do we call a program that harms a computer on purpose?', 'Malware (a virus)', 'Firmware', 'A browser'],
    ['What is 1 kilobyte roughly equal to?', 'About 1,000 bytes', 'About 10 bytes', 'About 1,000,000 bytes'],
  ];
  function tech() { const [q, ok, ...no] = pick(TECH); return { q, a: ok, c: shuffle([ok, ...no]) }; }

  // Manager maths (typed). Grade 5-6: big numbers, multiplication, division, fractions, percentages.
  function maths() {
    switch (rand(0, 8)) {
      case 0: { const b = rand(9, 15) * 10, s = rand(30, 70), k = rand(10, 35); return { q: `Your transfer budget is €${b} million. You buy a striker for €${s}M and a goalkeeper for €${k}M. How many millions are left?`, a: String(b - s - k) }; }
      case 1: { const seats = rand(30, 80) * 1000, sold = seats - rand(12, 95) * 50; return { q: `The stadium has ${seats.toLocaleString('en-US')} seats and ${sold.toLocaleString('en-US')} tickets are sold. How many seats are empty?`, a: String(seats - sold) }; }
      case 2: { const m = rand(6, 12), g = m * rand(2, 4); return { q: `A striker scored ${g} goals in ${m} matches. How many goals per match on average?`, a: String(g / m) }; }
      case 3: { const [tot, acc] = pick([[20, 17], [25, 20], [50, 40], [50, 45], [40, 30], [20, 15], [25, 24], [10, 9]]); return { q: `A midfielder made ${tot} passes and ${acc} reached a teammate. What percent were accurate?`, a: String((acc / tot) * 100) }; }
      case 4: { const w = rand(8, 22), d = rand(2, 9); return { q: `A win is worth 3 points and a draw 1 point. Your team has ${w} wins and ${d} draws. How many points?`, a: String(w * 3 + d) }; }
      case 5: { const wage = rand(3, 9) * 25000, wk = rand(3, 6); return { q: `A player earns €${wage.toLocaleString('en-US')} a week. How much is that in ${wk} weeks?`, a: String(wage * wk) }; }
      case 6: { const d = pick([4, 5, 8]), n = rand(2, d - 1), tot = d * rand(3, 8); return { q: `${n}/${d} of the ${tot} academy players are fit to play. How many players is that?`, a: String((tot / d) * n) }; }
      case 7: { const l = rand(9, 11) * 10, w = rand(6, 7) * 10; return { q: `A pitch is ${l} m long and ${w} m wide. What is its area in square metres?`, a: String(l * w) }; }
      default: { const added = rand(2, 7); return { q: `Kick-off is at minute 0. A match has two 45-minute halves, a 15-minute half-time break, and ${added} minutes of added time. How many minutes from kick-off to the final whistle?`, a: String(90 + 15 + added) }; }
    }
  }

  return { football, tech, maths, FOOTBALL, TECH, TOPICS, rand, shuffle, pick };
})();
