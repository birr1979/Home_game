// Kids' songs and the music box that plays them. Shared by Dash Robot and Baby Learn.
// Songs are rendered to a WAV and played on an <audio> element: live Web Audio is silent on iPhone.
// Notation: notes A-G (R = rest), optional # or b, ' or , for an octave up or down, then beats (default 1).
// Plain letters are the octave from C5; "|" only helps reading. All melodies are public domain.
'use strict';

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

const MusicBox = (() => {
  const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const NOTE = /^([A-GR])([#b]?)([',]*)(\d*\.?\d*)$/;

  // "C C G2 | R G,.5" -> [[frequency or null for a rest, beats], ...]. Plain letters are the octave from C5.
  function parseNotes(text) {
    return text.split(/\s+/).filter((t) => t && t !== '|').map((t) => {
      const m = NOTE.exec(t);
      if (!m) throw new Error(`bad note ${t}`);
      const [, letter, acc, oct, len] = m;
      const beats = len ? parseFloat(len) : 1;
      if (letter === 'R') return [null, beats];
      let midi = 72 + SEMITONES[letter] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0);
      for (const o of oct) midi += o === "'" ? 12 : -12;
      return [440 * 2 ** ((midi - 69) / 12), beats];
    });
  }
  const songBeats = (key) => parseNotes(SONGS[key].notes).reduce((t, [, b]) => t + b, 0);

  const RATE = 22050;
  const songCache = {};

  // A soft music box: a sine plus a little octave, fading after each note.
  function renderSong(key, bpm) {
    const id = `${key}@${bpm}`;
    if (songCache[id]) return songCache[id];
    const beat = 60 / bpm, notes = parseNotes(SONGS[key].notes);
    const total = notes.reduce((t, [, b]) => t + Math.floor(b * beat * RATE), 0);
    const pcm = new Int16Array(total), fade = Math.floor(0.01 * RATE), vol = 0.25;
    let pos = 0;
    for (const [f, b] of notes) {
      const n = Math.floor(b * beat * RATE);
      if (f) {
        for (let i = 0; i < n; i++) {
          const t = i / RATE;
          const env = Math.exp(-3.5 * t) * Math.min(1, i / 60, (n - i) / fade);
          const s = Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t);
          pcm[pos + i] = Math.round(vol * 32767 * env * s / 1.3);
        }
      }
      pos += n;
    }
    const head = new DataView(new ArrayBuffer(44));
    const str = (o, s) => [...s].forEach((c, i) => head.setUint8(o + i, c.charCodeAt(0)));
    str(0, 'RIFF'); head.setUint32(4, 36 + pcm.byteLength, true); str(8, 'WAVE');
    str(12, 'fmt '); head.setUint32(16, 16, true); head.setUint16(20, 1, true); head.setUint16(22, 1, true);
    head.setUint32(24, RATE, true); head.setUint32(28, RATE * 2, true); head.setUint16(32, 2, true); head.setUint16(34, 16, true);
    str(36, 'data'); head.setUint32(40, pcm.byteLength, true);
    return (songCache[id] = URL.createObjectURL(new Blob([head, pcm], { type: 'audio/wav' })));
  }

  return { parseNotes, songBeats, renderSong };
})();
