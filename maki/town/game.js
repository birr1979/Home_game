'use strict';
/*
 * Pocket Town: a pretend-play sandbox.
 * The world is 6000 x 700 units, six 1000-unit rooms side by side.
 * Every entity is positioned by its bottom-centre point (x, y).
 */
(() => {
  const W = 6000, H = 700;
  const FLOOR_MIN = 565, FLOOR_MAX = 685;   // the walkable floor band (gives depth)
  const GRAV = 1.3, MAX_ITEMS = 45;
  const SAVE_KEY = 'pocket-town-save-v1';
  const MUTE_KEY = 'pocket-town-muted';

  const $ = (s) => document.querySelector(s);
  const world = $('#world');
  const stage = $('#stage');
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

  /* ================= Art ================= */

  const ART = {};
  const item = (kind, w, h, body, props = {}) => { ART[kind] = { w, h, svg: svg(w, h, body), ...props }; };

  const PEOPLE = {
    pip:  { skin: '#ffd7b5', hair: '#ff8a3d', style: 'tuft',     shirt: '#4aa3ff', pants: '#34455e' },
    mo:   { skin: '#8d5a3b', hair: '#2b1a10', style: 'curly',    shirt: '#ffd23f', pants: '#5b4bb7' },
    juno: { skin: '#f1c27d', hair: '#3b2a1a', style: 'pigtails', shirt: '#ff7eb6', pants: '#2f9e78' },
    bo:   { skin: '#c68642', hair: '#151515', style: 'bun',      shirt: '#7b5cff', pants: '#ff8a3d' },
    // Two brothers
    rafi: { skin: '#d9a273', hair: '#3a2416', style: 'spiky',    shirt: '#4fc3f7', pants: '#5a6275' },
    teo:  { skin: '#d9a273', hair: '#3a2416', style: 'spiky',    shirt: '#ff9f43', pants: '#6b4a2e' },
    // Three princesses (they wear gowns)
    lila: { skin: '#6b4226', hair: '#1e1410', style: 'long',     dress: '#b79cff', trim: '#fff', dots: true },
    nell: { skin: '#ffe0c7', hair: '#d9542b', style: 'curly',    dress: '#7fe0b8', trim: '#fff6c9' },
    suri: { skin: '#e8b888', hair: '#151515', style: 'bun',      dress: '#3d6be0', trim: '#ff8ab0', sash: true },
    // The market cashier
    gus:  { skin: '#f1c27d', hair: '#8a5a2b', style: 'tuft',     shirt: '#fff', pants: '#34455e', apron: '#3fbf8f' },
  };

  // A long gown in place of shirt and trousers.
  // A heart centred on (cx, cy), about 2s wide.
  const heartPath = (cx, cy, s, fill) => `<path d="M${cx} ${cy + s * 0.9} C${cx - s * 1.6} ${cy - s * 0.1} ${cx - s * 0.6} ${cy - s * 1.2} ${cx} ${cy - s * 0.35} C${cx + s * 0.6} ${cy - s * 1.2} ${cx + s * 1.6} ${cy - s * 0.1} ${cx} ${cy + s * 0.9}Z" fill="${fill}"/>`;
  // Patterns for clothes: drawn on a shirt or a gown (on a friend or on a hanger).
  function patternSVG(p, where) {
    const W = 'fill="#fff" opacity=".7"';
    const spots = {
      shirt: { dots: [[42, 118], [66, 114], [54, 134], [76, 136], [40, 146]], stripes: [114, 128, 142], heart: [60, 128, 10] },
      gown: { dots: [[44, 150], [70, 140], [58, 176], [30, 192], [86, 186], [62, 204]], stripes: [150, 180], heart: [60, 158, 11] },
      hshirt: { dots: [[26, 50], [46, 48], [36, 66], [24, 82], [48, 84]], stripes: [52, 68, 84], heart: [36, 64, 10] },
      hgown: { dots: [[30, 70], [44, 66], [36, 96], [22, 130], [50, 126], [36, 150]], stripes: [100, 140], heart: [36, 90, 10] },
    }[where];
    if (p === 'dots') return spots.dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" ${W}/>`).join('');
    if (p === 'heart') return heartPath(...spots.heart, '#fff');
    if (p === 'stripes') {
      return spots.stripes.map((y) => {
        // stripes follow the outline: straight on a shirt, widening down a gown
        const half = where === 'shirt' ? 32 : where === 'hshirt' ? 19 : where === 'gown' ? 24 + (y - 100) * 0.26 : 10 + (y - 60) * 0.2;
        const cx = where === 'shirt' || where === 'gown' ? 60 : 36;
        return `<rect x="${cx - half}" y="${y}" width="${half * 2}" height="6" ${W}/>`;
      }).join('');
    }
    return '';
  }

  function gownSVG(c) {
    const dots = patternSVG(c.pattern || (c.dots ? 'dots' : 'plain'), 'gown');
    const hem = Array.from({ length: 9 }, (_, i) => `<circle cx="${12 + i * 12}" cy="${210 - Math.abs(4 - i) * 0.6}" r="7" fill="${c.trim}"/>`).join('');
    return `
      <ellipse cx="46" cy="216" rx="12" ry="5" fill="#3a3346"/><ellipse cx="74" cy="216" rx="12" ry="5" fill="#3a3346"/>
      <path d="M36 100 H84 Q90 140 112 208 Q60 218 8 208 Q30 140 36 100Z" fill="${c.dress}"/>
      ${hem}${dots}
      ${c.sash ? `<rect x="32" y="130" width="56" height="10" rx="5" fill="${c.trim}"/>` : `<path d="M40 104 Q60 118 80 104" stroke="${c.trim}" stroke-width="5" fill="none" stroke-linecap="round"/>`}
      <rect x="14" y="108" width="18" height="54" rx="9" fill="${c.dress}"/><circle cx="23" cy="166" r="9" fill="${c.skin}"/>
      <rect x="88" y="108" width="18" height="54" rx="9" fill="${c.dress}"/><circle cx="97" cy="166" r="9" fill="${c.skin}"/>
      <circle cx="23" cy="110" r="12" fill="${c.dress}"/><circle cx="97" cy="110" r="12" fill="${c.dress}"/>`;
  }

  function personSVG(c) {
    const hairBehind = c.style === 'long' ? `<path d="M16 60 Q8 150 28 166 Q60 174 92 166 Q112 150 104 60Z" fill="${c.hair}"/>` : '';
    const hairBack = c.style === 'pigtails'
      ? `<circle cx="9" cy="66" r="17" fill="${c.hair}"/><circle cx="111" cy="66" r="17" fill="${c.hair}"/>`
      : c.style === 'bun' ? `<circle cx="60" cy="12" r="17" fill="${c.hair}"/>` : '';
    const body = c.dress ? gownSVG(c) : `
      <rect x="38" y="176" width="18" height="38" rx="8" fill="${c.pants}"/>
      <rect x="64" y="176" width="18" height="38" rx="8" fill="${c.pants}"/>
      <ellipse cx="45" cy="214" rx="14" ry="6" fill="#3a3346"/><ellipse cx="75" cy="214" rx="14" ry="6" fill="#3a3346"/>
      <rect x="12" y="110" width="18" height="56" rx="9" fill="${c.shirt}"/><circle cx="21" cy="168" r="9" fill="${c.skin}"/>
      <rect x="90" y="110" width="18" height="56" rx="9" fill="${c.shirt}"/><circle cx="99" cy="168" r="9" fill="${c.skin}"/>
      <rect x="26" y="100" width="68" height="88" rx="26" fill="${c.shirt}"/>
      ${patternSVG(c.pattern, 'shirt')}
      <rect x="26" y="160" width="68" height="28" rx="12" fill="${c.pants}"/>
      ${c.apron ? `<path d="M36 108 H84 V184 Q60 192 36 184Z" fill="${c.apron}"/><path d="M36 108 L30 100 M84 108 L90 100" stroke="${c.apron}" stroke-width="5" stroke-linecap="round"/><rect x="66" y="124" width="12" height="8" rx="2" fill="#fff"/>` : ''}`;
    const hairFront = {
      tuft: `<path d="M16 58 Q14 12 60 14 Q106 12 104 58 Q92 32 60 34 Q28 32 16 58Z" fill="${c.hair}"/><path d="M56 16 Q62 0 76 4 Q64 8 64 18Z" fill="${c.hair}"/>`,
      spiky: `<path d="M16 58 L16 24 L30 32 L36 8 L50 26 L60 2 L70 26 L84 8 L90 32 L104 24 L104 58 Q92 34 60 36 Q28 34 16 58Z" fill="${c.hair}" stroke="${c.hair}" stroke-width="4" stroke-linejoin="round"/>`,
      long: `<path d="M14 64 Q10 14 60 14 Q110 14 106 64 Q100 34 72 30 Q66 42 48 40 Q30 40 14 64Z" fill="${c.hair}"/>`,
      curly: [[22, 46, 16], [34, 28, 17], [52, 18, 18], [70, 18, 18], [88, 28, 17], [100, 46, 16]]
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.hair}"/>`).join(''),
      pigtails: `<path d="M14 62 Q12 14 60 14 Q108 14 106 62 Q96 36 60 30 Q24 36 14 62Z" fill="${c.hair}"/>`,
      bun: `<path d="M16 56 Q16 14 60 16 Q104 14 104 56 Q60 26 16 56Z" fill="${c.hair}"/>`,
    }[c.style];
    return svg(120, 220, `
      ${hairBehind}
      ${body}
      ${hairBack}
      <circle cx="15" cy="66" r="9" fill="${c.skin}"/><circle cx="105" cy="66" r="9" fill="${c.skin}"/>
      <circle cx="60" cy="62" r="46" fill="${c.skin}"/>
      ${hairFront}
      <g class="eyes"><ellipse cx="43" cy="64" rx="5.5" ry="7.5" fill="#2b2433"/><ellipse cx="77" cy="64" rx="5.5" ry="7.5" fill="#2b2433"/>
        <circle cx="45" cy="61" r="2" fill="#fff"/><circle cx="79" cy="61" r="2" fill="#fff"/></g>
      <circle cx="32" cy="80" r="7" fill="#ff8ab0" opacity=".45"/><circle cx="88" cy="80" r="7" fill="#ff8ab0" opacity=".45"/>
      <path class="m-smile" d="M48 84 Q60 96 72 84" stroke="#2b2433" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse class="m-open" cx="60" cy="88" rx="9" ry="10" fill="#8a2f3a"/>`);
  }

  for (const [name, c] of Object.entries(PEOPLE)) {
    ART['kid-' + name] = {
      w: 120, h: 220, svg: personSVG(c), char: true,
      slots: { head: { x: 0, y: -204 }, mouth: { x: 0, y: -132 }, hand: { x: 39, y: -52 } },
    };
  }
  ART['kid-gus'].fixed = true; // the cashier stays at his till

  const CAT = '#f4a04a';
  ART.cat = {
    w: 120, h: 110, char: true,
    slots: { head: { x: -20, y: -95 }, mouth: { x: -20, y: -50 } },
    svg: svg(120, 110, `
      <path d="M98 74 Q122 54 110 28" stroke="${CAT}" stroke-width="11" fill="none" stroke-linecap="round"/>
      <rect x="46" y="86" width="13" height="22" rx="6" fill="${CAT}"/><rect x="62" y="88" width="13" height="20" rx="6" fill="#e08a35"/>
      <rect x="82" y="88" width="13" height="20" rx="6" fill="#e08a35"/><rect x="96" y="86" width="13" height="22" rx="6" fill="${CAT}"/>
      <ellipse cx="74" cy="78" rx="38" ry="24" fill="${CAT}"/>
      <path d="M64 58 q6 10 0 20 M80 56 q6 12 0 24" stroke="#e08a35" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M14 32 L18 4 L36 20Z" fill="${CAT}"/><path d="M66 32 L62 4 L44 20Z" fill="${CAT}"/>
      <path d="M19 26 L21 12 L30 21Z" fill="#ffb3c7"/><path d="M61 26 L59 12 L50 21Z" fill="#ffb3c7"/>
      <circle cx="40" cy="45" r="30" fill="${CAT}"/>
      <g class="eyes"><circle cx="30" cy="42" r="4.5" fill="#2b2433"/><circle cx="50" cy="42" r="4.5" fill="#2b2433"/></g>
      <path d="M36 51 L44 51 L40 56Z" fill="#ff8ab0"/>
      <path class="m-smile" d="M33 58 Q36.5 62 40 58 Q43.5 62 47 58" stroke="#2b2433" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <ellipse class="m-open" cx="40" cy="61" rx="6" ry="6" fill="#8a2f3a"/>
      <path d="M22 53 H5 M22 57 L7 62 M58 53 H75 M58 57 L73 62" stroke="#7a5a3a" stroke-width="1.6" stroke-linecap="round"/>`),
  };

  // Food (can be eaten)
  item('apple', 44, 48, `<path d="M22 12 C10 4 0 14 2 26 C4 40 14 48 22 44 C30 48 40 40 42 26 C44 14 34 4 22 12Z" fill="#ef4b4b"/><path d="M22 12 Q23 4 27 1" stroke="#6b3e1f" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M24 8 Q32 1 37 7 Q30 12 24 8Z" fill="#5cb85c"/><ellipse cx="13" cy="22" rx="4" ry="7" fill="#fff" opacity=".4"/>`, { food: true });
  item('banana', 64, 40, `<path d="M8 10 Q10 34 34 36 Q54 36 60 22 Q50 28 34 26 Q16 24 14 8Z" fill="#ffd23f" stroke="#e0a800" stroke-width="2" stroke-linejoin="round"/><path d="M8 10 L6 3 L14 6Z" fill="#6b4f1d"/>`, { food: true });
  item('milk', 40, 66, `<path d="M6 20 L20 6 L34 20 V62 H6Z" fill="#fff" stroke="#c9d6e3" stroke-width="2"/><rect x="14" y="0" width="12" height="8" fill="#4aa3ff"/><rect x="6" y="32" width="28" height="18" fill="#4aa3ff"/><circle cx="20" cy="41" r="5" fill="#fff"/>`, { food: true });
  item('cheese', 54, 40, `<path d="M2 38 L2 18 L52 4 L52 38Z" fill="#ffc94a" stroke="#e8a92c" stroke-width="2" stroke-linejoin="round"/><path d="M2 18 L52 4 L52 12 L2 24Z" fill="#ffdd7a"/><circle cx="16" cy="30" r="4" fill="#e8a92c"/><circle cx="36" cy="25" r="5" fill="#e8a92c"/><circle cx="45" cy="33" r="3" fill="#e8a92c"/>`, { food: true });
  item('carrot', 30, 64, `<path d="M8 18 L22 18 L15 62Z" fill="#ff8a1f" stroke-linejoin="round"/><path d="M15 18 Q8 6 4 2 M15 18 Q15 4 15 0 M15 18 Q22 6 26 2" stroke="#4caf50" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M11 28 h5 M12 38 h4 M14 48 h3" stroke="#d96a00" stroke-width="2"/>`, { food: true });
  item('juice', 36, 58, `<rect x="4" y="12" width="28" height="44" rx="5" fill="#ff9f43"/><rect x="4" y="12" width="28" height="10" fill="#ffd166"/><path d="M24 12 L28 0" stroke="#ff5d8f" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="38" r="7" fill="#fff" opacity=".75"/><circle cx="18" cy="38" r="4" fill="#ff9f43"/>`, { food: true });
  item('cake', 60, 54, `<rect x="4" y="22" width="52" height="30" rx="6" fill="#ffb3c7"/><path d="M4 30 Q10 38 17 30 Q24 38 30 30 Q37 38 43 30 Q50 38 56 30 V26 H4Z" fill="#fff"/><rect x="27" y="7" width="6" height="16" rx="2" fill="#7ec8ff"/><path d="M30 0 Q35 4 30 8 Q25 4 30 0Z" fill="#ffb020"/><circle cx="14" cy="42" r="3" fill="#ff5d8f"/><circle cx="30" cy="44" r="3" fill="#ff5d8f"/><circle cx="46" cy="42" r="3" fill="#ff5d8f"/>`, { food: true });
  item('cookie', 44, 44, `<circle cx="22" cy="22" r="20" fill="#d9a05b" stroke="#b97a35" stroke-width="2"/><circle cx="14" cy="16" r="3" fill="#5a3416"/><circle cx="28" cy="13" r="3" fill="#5a3416"/><circle cx="25" cy="28" r="3" fill="#5a3416"/><circle cx="13" cy="29" r="2.5" fill="#5a3416"/><circle cx="33" cy="23" r="2" fill="#5a3416"/>`, { food: true });

  // Toys
  item('teddy', 66, 76, `<circle cx="15" cy="14" r="11" fill="#b5763c"/><circle cx="51" cy="14" r="11" fill="#b5763c"/><circle cx="15" cy="14" r="5" fill="#e8b98a"/><circle cx="51" cy="14" r="5" fill="#e8b98a"/><ellipse cx="33" cy="58" rx="22" ry="18" fill="#b5763c"/><ellipse cx="33" cy="60" rx="10" ry="9" fill="#e8b98a"/><ellipse cx="14" cy="70" rx="8" ry="6" fill="#c98a4b"/><ellipse cx="52" cy="70" rx="8" ry="6" fill="#c98a4b"/><circle cx="33" cy="28" r="21" fill="#c98a4b"/><ellipse cx="33" cy="35" rx="9" ry="7" fill="#e8b98a"/><circle cx="33" cy="32" r="3" fill="#3a2414"/><circle cx="25" cy="25" r="3" fill="#3a2414"/><circle cx="41" cy="25" r="3" fill="#3a2414"/>`);
  item('ball', 50, 50, `<circle cx="25" cy="25" r="23" fill="#4aa3ff"/><path d="M2 25 H48" stroke="#fff" stroke-width="6"/><path d="M25 2 Q12 25 25 48" stroke="#ffd23f" stroke-width="6" fill="none"/><circle cx="17" cy="14" r="4" fill="#fff" opacity=".5"/>`);
  item('duck', 54, 46, `<ellipse cx="31" cy="32" rx="22" ry="13" fill="#ffd23f"/><circle cx="19" cy="17" r="12" fill="#ffd23f"/><path d="M9 14 L0 19 L9 23Z" fill="#ff8a1f"/><circle cx="17" cy="14" r="2.5" fill="#2b2433"/><path d="M28 28 Q40 22 47 32 Q36 38 28 28Z" fill="#f2b705"/>`);
  item('book', 54, 42, `<rect x="2" y="6" width="50" height="34" rx="3" fill="#5a3fd6"/><rect x="6" y="3" width="44" height="34" rx="2" fill="#fff"/><rect x="2" y="2" width="48" height="34" rx="3" fill="#9b7bff"/><rect x="14" y="10" width="26" height="6" rx="3" fill="#fff" opacity=".85"/><circle cx="27" cy="25" r="5" fill="#ffd23f"/>`);
  item('flower', 34, 64, `<path d="M17 30 V64" stroke="#3fa34d" stroke-width="4"/><path d="M17 50 Q6 44 4 36 Q14 38 17 50Z" fill="#5cc96b"/><g fill="#ff7eb6"><circle cx="17" cy="8" r="8"/><circle cx="28" cy="16" r="8"/><circle cx="24" cy="28" r="8"/><circle cx="10" cy="28" r="8"/><circle cx="6" cy="16" r="8"/></g><circle cx="17" cy="18" r="6" fill="#ffd23f"/>`);

  // Things to wear (wear = how far the item sinks onto the head)
  item('partyhat', 50, 60, `<path d="M25 2 L48 56 Q25 64 2 56Z" fill="#ff5d8f" stroke-linejoin="round"/><path d="M15 30 L35 30 M9 44 L41 44" stroke="#ffd23f" stroke-width="5"/><circle cx="25" cy="4" r="6" fill="#7ec8ff"/>`, { wear: 12 });
  item('crown', 70, 44, `<path d="M4 40 L4 10 L20 24 L35 4 L50 24 L66 10 L66 40Z" fill="#ffc83d" stroke="#e09b00" stroke-width="3" stroke-linejoin="round"/><circle cx="35" cy="30" r="5" fill="#ff5d8f"/><circle cx="18" cy="32" r="3.5" fill="#4aa3ff"/><circle cx="52" cy="32" r="3.5" fill="#4aa3ff"/>`, { wear: 14 });
  item('cap', 96, 40, `<path d="M14 36 Q14 2 50 2 Q86 2 86 36Z" fill="#3fbf8f"/><path d="M60 33 H96 Q94 40 60 40Z" fill="#2a9a70"/><circle cx="50" cy="5" r="4" fill="#2a9a70"/>`, { wear: 16 });
  item('tiara', 64, 34, `<path d="M4 32 Q6 18 14 20 L20 8 L28 18 L32 2 L36 18 L44 8 L50 20 Q58 18 60 32 Q32 26 4 32Z" fill="#e6ecf5" stroke="#b8c4d6" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="20" r="5" fill="#ff5d8f"/><circle cx="20" cy="24" r="3" fill="#7ec8ff"/><circle cx="44" cy="24" r="3" fill="#7ec8ff"/>`, { wear: 8 });
  item('flowercrown', 80, 30, `<path d="M4 22 Q40 10 76 22" stroke="#4cb85b" stroke-width="5" fill="none" stroke-linecap="round"/>${[[10, 20, '#ff7eb6'], [26, 14, '#ffd23f'], [40, 12, '#fff'], [54, 14, '#ff9f43'], [70, 20, '#b79cff']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="8" fill="${c}"/><circle cx="${x}" cy="${y}" r="3" fill="#ffd23f"/>`).join('')}`, { wear: 8 });
  item('bow', 64, 34, `<path d="M32 17 L4 2 Q0 17 4 32Z" fill="#ff5d8f" stroke-linejoin="round"/><path d="M32 17 L60 2 Q64 17 60 32Z" fill="#ff5d8f" stroke-linejoin="round"/><circle cx="32" cy="17" r="7" fill="#ff8ab0"/>`, { wear: 6 });

  // Bath things
  item('soap', 50, 34, `<rect x="2" y="12" width="46" height="22" rx="10" fill="#ff9fc8"/><rect x="9" y="16" width="32" height="7" rx="3.5" fill="#ffd0e4"/><g fill="#fff" stroke="#bfe6ff" stroke-width="2"><circle cx="13" cy="8" r="5"/><circle cx="25" cy="5" r="3.5"/><circle cx="36" cy="8" r="4"/></g>`);
  item('sponge', 52, 36, `<rect x="2" y="4" width="48" height="32" rx="10" fill="#ffd23f"/><rect x="2" y="26" width="48" height="10" rx="5" fill="#3fbf8f"/><g fill="#e8b400"><circle cx="14" cy="13" r="3.5"/><circle cx="28" cy="11" r="2.5"/><circle cx="38" cy="17" r="3.5"/><circle cx="22" cy="20" r="2"/></g>`);
  item('brush', 24, 74, `<rect x="9" y="22" width="8" height="52" rx="4" fill="#4aa3ff"/><rect x="7" y="4" width="12" height="22" rx="5" fill="#4aa3ff"/><rect x="0" y="6" width="8" height="16" rx="2" fill="#fff" stroke="#bfe6ff" stroke-width="2"/><path d="M2 6 Q-2 0 6 1 Q10 4 6 6Z" fill="#7ee0c0"/>`);
  item('showercap', 84, 38, `<path d="M8 34 Q6 2 42 2 Q78 2 76 34Z" fill="#7ec8ff"/><g fill="#fff" opacity=".85"><circle cx="26" cy="16" r="4"/><circle cx="44" cy="10" r="4"/><circle cx="60" cy="20" r="4"/><circle cx="38" cy="26" r="3"/></g><path d="M2 32 Q12 38 22 32 Q32 38 42 32 Q52 38 62 32 Q72 38 82 32 V36 Q42 40 2 36Z" fill="#4aa3ff"/>`, { wear: 14 });

  const FOODS = ['apple', 'banana', 'milk', 'cheese', 'carrot', 'juice'];
  const BAKES = ['cake', 'cookie', 'cookie'];
  const HATS = ['partyhat', 'crown', 'cap', 'bow', 'tiara', 'flowercrown'];
  const TOYS = ['teddy', 'ball', 'duck', 'book'];
  const BATH = ['soap', 'sponge', 'brush', 'showercap', 'duck'];
  item('flour', 44, 56, `<path d="M6 12 Q4 4 12 6 L32 6 Q40 4 38 12 L40 52 Q22 58 4 52Z" fill="#f3e6cf" stroke="#d9c4a0" stroke-width="2" stroke-linejoin="round"/><path d="M8 10 Q22 16 36 10" stroke="#d9c4a0" stroke-width="2" fill="none"/><path d="M22 46 V24 M22 30 l-6 -5 M22 30 l6 -5 M22 37 l-6 -5 M22 37 l6 -5" stroke="#e0a800" stroke-width="3" stroke-linecap="round" fill="none"/>`);

  // Home supplies are limited. Each one has a counter; buying things at the market fills it up.
  const STOCK = {
    fridge: { start: 6, x: 1215, y: 250, icon: '🧊' },
    oven:   { start: 4, x: 1425, y: 440, icon: '🍪' },
    sink:   { start: 4, x: 3265, y: 395, icon: '🧼' },
  };
  const STOCK_MAX = 30;
  // What a scanned item adds to, and how much.
  const restocks = (kind) => kind === 'flour' ? ['oven', 3]
    : FOODS.includes(kind) ? ['fridge', 1]
    : BAKES.includes(kind) ? ['oven', 1]
    : BATH.includes(kind) ? ['sink', 1] : null;
  const MARKET = { produce: ['apple', 'banana', 'carrot'], cooler: ['milk', 'cheese', 'juice'], goods: ['flour', 'flour', 'soap', 'sponge', 'brush', 'showercap'] };
  const MARKET_KINDS = [...new Set(Object.values(MARKET).flat())]; // everything the market sells has a price
  const MONEY_MAX = 9999;

  // School chalkboards: the English alphabet and the 34 base letters of the Amharic (Ge'ez) alphabet.
  const ABC_ROWS = ['ABCDEFG', 'HIJKLMN', 'OPQRSTU', 'VWXYZ'];
  const FIDEL_ROWS = ['ሀለሐመሠረሰሸቀ', 'በቨተቸኀነኘአከ', 'ኸወዐዘዠየደጀ', 'ገጠጨጰጸፀፈፐ'];
  // How each Amharic letter sounds (its first form ends in a short "uh"), spelled for an English voice.
  // Used when the device has no Amharic voice of its own.
  const FIDEL_SAY = {
    'ሀ': 'huh', 'ለ': 'luh', 'ሐ': 'huh', 'መ': 'muh', 'ሠ': 'suh', 'ረ': 'ruh', 'ሰ': 'suh', 'ሸ': 'shuh', 'ቀ': 'kuh',
    'በ': 'buh', 'ቨ': 'vuh', 'ተ': 'tuh', 'ቸ': 'chuh', 'ኀ': 'huh', 'ነ': 'nuh', 'ኘ': 'nyuh', 'አ': 'uh', 'ከ': 'kuh',
    'ኸ': 'huh', 'ወ': 'wuh', 'ዐ': 'uh', 'ዘ': 'zuh', 'ዠ': 'zhuh', 'የ': 'yuh', 'ደ': 'duh', 'ጀ': 'juh',
    'ገ': 'guh', 'ጠ': 'tuh', 'ጨ': 'chuh', 'ጰ': 'puh', 'ጸ': 'tsuh', 'ፀ': 'tsuh', 'ፈ': 'fuh', 'ፐ': 'puh',
  };
  const CHALK = ['#ffffff', '#ffd8e8', '#fff6a8', '#c8f0ff', '#d8ffd0'];
  const LATIN_FONT = "system-ui, 'Segoe UI', Roboto, sans-serif";
  const ETHIOPIC_FONT = "Nyala, Ebrima, Kefa, 'Noto Sans Ethiopic', 'Abyssinica SIL', sans-serif";
  function boardSVG(rows, gap, size, font) {
    const ys = [76, 136, 196, 256];
    const letters = rows.map((row, r) => [...row].map((ch, i) => {
      const x = 220 + (i - (row.length - 1) / 2) * gap;
      return `<text class="ltr" x="${x}" y="${ys[r]}" text-anchor="middle" font-size="${size}" font-weight="700" font-family="${font}" fill="${CHALK[(r * 3 + i) % CHALK.length]}">${ch}</text>`;
    }).join('')).join('');
    return `<rect width="440" height="290" rx="14" fill="#b5763c"/><rect x="14" y="14" width="412" height="262" rx="6" fill="#2f5d4a"/>${letters}
      <rect x="10" y="280" width="420" height="16" rx="6" fill="#9a6232"/><rect x="60" y="273" width="26" height="8" rx="3" fill="#fff"/><rect x="100" y="274" width="20" height="7" rx="3" fill="#ffd8e8"/><rect x="330" y="271" width="44" height="14" rx="4" fill="#ffd23f"/>`;
  }
  const DESK = `<rect width="160" height="16" rx="6" fill="#ff9f43"/><rect x="12" y="16" width="12" height="94" rx="4" fill="#b5651d"/><rect x="136" y="16" width="12" height="94" rx="4" fill="#b5651d"/><rect x="24" y="44" width="112" height="10" rx="4" fill="#e8862a"/>`;
  const BATH_TOP = 520, FLOAT_Y = 472; // where friends stand in the tub, and where floating toys bob

  /* ================= Furniture & decoration ================= */
  // Coordinates are world units: x/y is the top-left corner.
  const FURN = [
    // ---- Bedroom (room 0)
    { room: 0, deco: true, x: 330, y: 180, w: 200, h: 170, svg: `<rect width="200" height="170" rx="12" fill="#fff"/><rect x="10" y="10" width="180" height="150" rx="6" fill="#9fd8ff"/><circle cx="140" cy="52" r="18" fill="#fff6a8"/><path d="M100 10 V160 M10 85 H190" stroke="#fff" stroke-width="8"/><path d="M0 0 H44 Q22 80 32 170 H0Z" fill="#ff9fb8"/><path d="M200 0 H156 Q178 80 168 170 H200Z" fill="#ff9fb8"/>` },
    { room: 0, deco: true, x: 640, y: 80, w: 130, h: 110, svg: `<rect width="130" height="110" rx="8" fill="#ffd23f"/><rect x="10" y="10" width="110" height="90" rx="4" fill="#fff"/><path d="M65 26 L73 46 L95 47 L78 60 L84 82 L65 70 L46 82 L52 60 L35 47 L57 46Z" fill="#ff7eb6"/>` },
    { room: 0, deco: true, x: 250, y: 592, w: 320, h: 60, svg: `<ellipse cx="160" cy="30" rx="160" ry="30" fill="#b6a3ff"/><ellipse cx="160" cy="30" rx="120" ry="20" fill="#d3c7ff"/>` },
    // The wardrobe opens to show a hat shelf and a rail of clothes (the hangers are added in buildWorld).
    // Tall enough for big, easy-to-tap hat spots (2 rows of 2) above the rail of hangers.
    { room: 0, id: 'wardrobe', action: 'wardrobe', x: 40, y: 100, w: 270, h: 450,
      surfaces: [{ x1: 46, x2: 304, top: 100 }],
      svg: `<rect width="270" height="438" rx="14" fill="#c98a4b"/><rect x="10" y="12" width="250" height="412" rx="8" fill="#6b3f1a"/>
        <rect x="10" y="94" width="250" height="8" fill="#c98a4b"/><rect x="10" y="176" width="250" height="8" fill="#c98a4b"/>
        <rect x="14" y="190" width="242" height="6" rx="3" fill="#d9dde6"/>
        <g class="ldoor"><rect x="10" y="12" width="123" height="412" rx="8" fill="#e0a868"/><circle cx="120" cy="220" r="7" fill="#7a4a1f"/>${heartPath(71, 90, 14, '#ff9fb8')}</g>
        <g class="rdoor"><rect x="137" y="12" width="123" height="412" rx="8" fill="#e0a868"/><circle cx="150" cy="220" r="7" fill="#7a4a1f"/>${heartPath(198, 90, 14, '#ff9fb8')}</g>
        <rect x="14" y="436" width="22" height="14" fill="#7a4a1f"/><rect x="234" y="436" width="22" height="14" fill="#7a4a1f"/>` },
    { room: 0, id: 'toybox', action: 'toybox', x: 322, y: 474, w: 150, h: 96,
      surfaces: [{ x1: 326, x2: 464, top: 480 }],
      svg: `<rect y="18" width="150" height="78" rx="10" fill="#ff7eb6"/><circle cx="40" cy="58" r="12" fill="#ffd23f"/><path d="M75 44 L86 68 H64Z" fill="#7ec8ff"/><rect x="100" y="47" width="22" height="22" rx="4" fill="#3fbf8f"/><rect class="lid" y="4" width="150" height="20" rx="8" fill="#ff5d8f"/>` },
    { room: 0, id: 'bed', x: 560, y: 400, w: 360, h: 170,
      surfaces: [{ x1: 572, x2: 905, top: 470, tag: 'bed' }],
      svg: `<rect x="300" width="56" height="170" rx="20" fill="#7b5cff"/><rect y="40" width="22" height="130" rx="8" fill="#7b5cff"/><rect x="8" y="70" width="344" height="62" rx="16" fill="#fff"/><rect x="240" y="46" width="70" height="36" rx="15" fill="#fff" stroke="#e4defa" stroke-width="3"/><rect x="8" y="96" width="290" height="50" rx="14" fill="#ffd23f"/><path d="M14 112 H292" stroke="#ffb020" stroke-width="4" stroke-dasharray="10 10"/><rect x="10" y="140" width="340" height="16" rx="6" fill="#5a3fd6"/><rect x="16" y="150" width="16" height="20" fill="#5a3fd6"/><rect x="326" y="150" width="16" height="20" fill="#5a3fd6"/>` },
    { room: 0, id: 'shelf', x: 640, y: 230, w: 200, h: 24,
      surfaces: [{ x1: 646, x2: 834, top: 230 }],
      svg: `<rect width="200" height="14" rx="4" fill="#c98a4b"/><path d="M24 14 L34 24 M176 14 L166 24" stroke="#7a4a1f" stroke-width="5" stroke-linecap="round"/>` },
    { room: 0, id: 'lamp0', action: 'lamp', x: 440, y: 0, w: 100, h: 160,
      svg: `<path d="M50 0 V72" stroke="#5a4a6b" stroke-width="3"/><ellipse class="glow" cx="50" cy="128" rx="54" ry="32" fill="#fff6a8" opacity=".55"/><path d="M18 112 Q50 48 82 112Z" fill="#ffd23f"/><circle class="bulb" cx="50" cy="114" r="10" fill="#fff6a8"/>` },

    // ---- Kitchen (room 1)
    { room: 1, deco: true, x: 1300, y: 100, w: 180, h: 150, svg: `<rect width="180" height="150" rx="12" fill="#fff"/><rect x="10" y="10" width="160" height="130" rx="6" fill="#9fd8ff"/><path d="M90 10 V140 M10 75 H170" stroke="#fff" stroke-width="8"/><path d="M0 0 H180 V26 Q135 46 90 26 Q45 46 0 26Z" fill="#ff9f43"/>` },
    { room: 1, deco: true, x: 1870, y: 150, w: 100, h: 100, svg: `<circle cx="50" cy="50" r="48" fill="#ff7eb6"/><circle cx="50" cy="50" r="38" fill="#fff"/><path d="M50 50 V22 M50 50 H70" stroke="#4a3a6b" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="50" r="5" fill="#4a3a6b"/>` },
    { room: 1, id: 'fridge', action: 'fridge', x: 1060, y: 230, w: 170, h: 330,
      surfaces: [{ x1: 1066, x2: 1224, top: 230 }],
      svg: `<rect width="170" height="326" rx="20" fill="#d7ecf8"/><rect x="2" y="2" width="166" height="106" rx="18" fill="#e9f6ff" stroke="#bcd8ea" stroke-width="4"/><rect x="140" y="36" width="10" height="50" rx="5" fill="#9cc3dc"/><g class="door"><rect x="2" y="112" width="166" height="212" rx="18" fill="#e9f6ff" stroke="#bcd8ea" stroke-width="4"/><rect x="140" y="140" width="10" height="80" rx="5" fill="#9cc3dc"/><circle cx="42" cy="160" r="11" fill="#ff5d8f"/><rect x="62" y="180" width="32" height="26" rx="3" fill="#ffd23f" transform="rotate(-8 78 193)"/><circle cx="50" cy="240" r="9" fill="#4aa3ff"/></g>` },
    { room: 1, id: 'counter', action: 'oven', x: 1250, y: 400, w: 320, h: 160,
      surfaces: [{ x1: 1256, x2: 1440, top: 400 }, { x1: 1520, x2: 1564, top: 400 }],
      svg: `<rect x="192" y="-8" width="80" height="8" rx="3" fill="#3a3346"/><rect x="200" y="-38" width="64" height="32" rx="8" fill="#ff5d5d"/><rect x="190" y="-40" width="84" height="9" rx="4" fill="#e04040"/><rect width="320" height="18" rx="6" fill="#ff9f43"/><rect x="6" y="18" width="308" height="142" fill="#fff3e0"/><rect x="20" y="34" width="130" height="112" rx="8" fill="#ffd8a8"/><circle cx="136" cy="90" r="5" fill="#c98a4b"/><rect x="170" y="34" width="130" height="104" rx="10" fill="#555b66"/><rect x="182" y="60" width="106" height="64" rx="8" fill="#ffb84d" opacity=".9"/><circle cx="194" cy="46" r="5" fill="#ff5d5d"/><circle cx="214" cy="46" r="5" fill="#ffd23f"/>` },
    { room: 1, id: 'table', x: 1640, y: 440, w: 280, h: 130,
      surfaces: [{ x1: 1646, x2: 1914, top: 440 }],
      svg: `<rect x="24" y="20" width="16" height="110" rx="4" fill="#2a9a70"/><rect x="240" y="20" width="16" height="110" rx="4" fill="#2a9a70"/><rect width="280" height="20" rx="8" fill="#3fbf8f"/><path d="M6 16 H274 V36 Q256 48 240 36 Q222 48 206 36 Q188 48 172 36 Q154 48 140 36 Q122 48 106 36 Q88 48 72 36 Q54 48 40 36 Q22 48 6 36Z" fill="#fff"/>` },
    { room: 1, id: 'lamp1', action: 'lamp', x: 1730, y: 0, w: 100, h: 160,
      svg: `<path d="M50 0 V72" stroke="#5a4a6b" stroke-width="3"/><ellipse class="glow" cx="50" cy="128" rx="54" ry="32" fill="#fff6a8" opacity=".55"/><path d="M18 112 Q50 48 82 112Z" fill="#3fbf8f"/><circle class="bulb" cx="50" cy="114" r="10" fill="#fff6a8"/>` },

    // ---- Garden (room 2)
    { room: 2, deco: true, cls: 'cloud', x: 2120, y: 50, w: 180, h: 70, svg: `<g fill="#fff"><circle cx="50" cy="44" r="26"/><circle cx="90" cy="30" r="30"/><circle cx="130" cy="44" r="24"/><rect x="40" y="40" width="100" height="30" rx="15"/></g>` },
    { room: 2, deco: true, cls: 'cloud', x: 2500, y: 120, w: 140, h: 56, svg: `<g fill="#fff" opacity=".9"><circle cx="40" cy="34" r="20"/><circle cx="72" cy="24" r="24"/><circle cx="102" cy="34" r="18"/><rect x="30" y="30" width="80" height="24" rx="12"/></g>` },
    { room: 2, deco: true, x: 2000, y: 420, w: 1000, h: 110, svg: `<g fill="#fff">${Array.from({ length: 21 }, (_, i) => `<path d="M${i * 50 + 10} 110 V22 L${i * 50 + 25} 6 L${i * 50 + 40} 22 V110Z"/>`).join('')}<rect y="40" width="1000" height="10"/><rect y="78" width="1000" height="10"/></g>` },
    { room: 2, id: 'sun', action: 'sun', x: 2790, y: 40, w: 130, h: 130,
      svg: `<g class="sunface"><g class="rays" stroke="#ffd23f" stroke-width="8" stroke-linecap="round">${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${65 + Math.cos(a) * 50} ${65 + Math.sin(a) * 50} L${65 + Math.cos(a) * 62} ${65 + Math.sin(a) * 62}"/>`; }).join('')}</g><circle cx="65" cy="65" r="40" fill="#ffd23f"/><circle cx="52" cy="60" r="4" fill="#b37a00"/><circle cx="78" cy="60" r="4" fill="#b37a00"/><path d="M52 76 Q65 86 78 76" stroke="#b37a00" stroke-width="4" fill="none" stroke-linecap="round"/></g><g class="moon"><circle cx="65" cy="65" r="38" fill="#fff6c9"/><circle cx="82" cy="54" r="32" fill="#2a2a6e"/></g>` },
    { room: 2, id: 'tree', action: 'tree', x: 2060, y: 140, w: 320, h: 430,
      svg: `<path d="M136 430 Q140 300 150 220 H174 Q182 300 188 430Z" fill="#9a6232"/><circle cx="80" cy="170" r="70" fill="#4cb85b"/><circle cx="240" cy="170" r="70" fill="#4cb85b"/><circle cx="160" cy="130" r="110" fill="#5cc96b"/><circle cx="160" cy="70" r="70" fill="#6fd67c"/><g fill="#ef4b4b"><circle cx="100" cy="130" r="12"/><circle cx="200" cy="90" r="12"/><circle cx="230" cy="180" r="12"/><circle cx="140" cy="200" r="12"/><circle cx="70" cy="200" r="11"/></g>` },
    { room: 2, id: 'bench', x: 2460, y: 440, w: 240, h: 130,
      surfaces: [{ x1: 2468, x2: 2692, top: 480 }],
      svg: `<rect x="30" y="0" width="12" height="60" fill="#8a5a2b"/><rect x="198" y="0" width="12" height="60" fill="#8a5a2b"/><rect x="0" y="2" width="240" height="14" rx="6" fill="#ff9f43"/><rect x="0" y="22" width="240" height="14" rx="6" fill="#ff9f43"/><rect x="0" y="40" width="240" height="16" rx="6" fill="#e8862a"/><rect x="18" y="56" width="14" height="74" rx="4" fill="#8a5a2b"/><rect x="208" y="56" width="14" height="74" rx="4" fill="#8a5a2b"/>` },
    { room: 2, id: 'bush', action: 'bush', x: 2760, y: 470, w: 190, h: 100,
      svg: `<circle cx="50" cy="60" r="42" fill="#4cb85b"/><circle cx="140" cy="60" r="44" fill="#4cb85b"/><circle cx="95" cy="46" r="50" fill="#5cc96b"/><g fill="#ff7eb6"><circle cx="60" cy="40" r="8"/><circle cx="110" cy="26" r="8"/><circle cx="150" cy="52" r="8"/></g><g fill="#ffd23f"><circle cx="90" cy="60" r="7"/><circle cx="40" cy="70" r="7"/><circle cx="130" cy="78" r="7"/></g>` },

    // ---- Bathroom (room 3)
    { room: 3, deco: true, x: 3400, y: 90, w: 150, h: 150, svg: `<circle cx="75" cy="75" r="74" fill="#fff"/><circle cx="75" cy="75" r="60" fill="#9fd8ff"/><path d="M75 15 V135 M15 75 H135" stroke="#fff" stroke-width="8"/><circle cx="100" cy="48" r="12" fill="#fff6a8"/>` },
    { room: 3, deco: true, x: 3110, y: 120, w: 140, h: 180, svg: `<ellipse cx="70" cy="90" rx="68" ry="88" fill="#ffd23f"/><ellipse cx="70" cy="90" rx="56" ry="76" fill="#dff4ff"/><path d="M40 60 L64 36 M44 84 L84 44" stroke="#fff" stroke-width="8" stroke-linecap="round"/>` },
    { room: 3, deco: true, x: 3310, y: 290, w: 110, h: 170, svg: `<rect x="0" y="0" width="110" height="10" rx="5" fill="#b8c4d6"/><rect x="10" y="4" width="90" height="160" rx="10" fill="#ff9fb8"/><rect x="10" y="120" width="90" height="12" fill="#fff"/><rect x="10" y="140" width="90" height="8" fill="#fff"/>` },
    { room: 3, deco: true, x: 3540, y: 596, w: 300, h: 56, svg: `<rect width="300" height="56" rx="28" fill="#b6a3ff"/><rect x="18" y="10" width="264" height="36" rx="18" fill="#d3c7ff"/>` },
    { room: 3, id: 'sink', action: 'sink', x: 3080, y: 320, w: 200, h: 240,
      surfaces: [{ x1: 3086, x2: 3274, top: 360 }],
      svg: `<rect x="92" y="4" width="16" height="38" rx="6" fill="#b8c4d6"/><path d="M100 10 Q100 0 116 0 H128" stroke="#b8c4d6" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="80" cy="30" r="8" fill="#ff7eb6"/><circle cx="120" cy="30" r="8" fill="#4aa3ff"/><rect y="40" width="200" height="22" rx="8" fill="#fff"/><rect x="6" y="62" width="188" height="170" rx="6" fill="#7ec8ff"/><g class="door"><rect x="14" y="72" width="82" height="150" rx="8" fill="#9fd8ff"/><rect x="104" y="72" width="82" height="150" rx="8" fill="#9fd8ff"/><circle cx="84" cy="146" r="6" fill="#fff"/><circle cx="116" cy="146" r="6" fill="#fff"/></g><rect x="14" y="232" width="20" height="8" fill="#4a90c8"/><rect x="166" y="232" width="20" height="8" fill="#4a90c8"/>` },
    { room: 3, id: 'tub', action: 'tub', x: 3500, y: 380, w: 400, h: 190,
      surfaces: [{ x1: 3530, x2: 3870, top: BATH_TOP, tag: 'bath' }],
      svg: `<rect x="356" y="0" width="16" height="80" rx="7" fill="#b8c4d6"/><path d="M364 12 H330 Q318 12 318 28" stroke="#b8c4d6" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="364" cy="56" r="10" fill="#ff7eb6"/><rect x="12" y="60" width="376" height="130" rx="40" fill="#cdeaff"/>` },
    // The front of the tub sits in front of friends standing in the water.
    { room: 3, deco: true, z: 1050, x: 3500, y: 440, w: 400, h: 132,
      svg: `<path d="M0 22 H400 Q398 104 336 112 H64 Q2 104 0 22Z" fill="#8fd3ff"/><rect x="0" y="12" width="400" height="20" rx="10" fill="#fff"/><g fill="#fff">${[20, 54, 92, 130, 168, 206, 244, 282, 320, 356, 384].map((x, i) => `<circle cx="${x}" cy="${10 - (i % 3) * 3}" r="${12 + (i % 3) * 4}"/>`).join('')}</g><rect x="56" y="110" width="26" height="22" rx="8" fill="#ffd23f"/><rect x="318" y="110" width="26" height="22" rx="8" fill="#ffd23f"/>` },
    { room: 3, id: 'lamp3', action: 'lamp', x: 3640, y: 0, w: 100, h: 160,
      svg: `<path d="M50 0 V72" stroke="#5a4a6b" stroke-width="3"/><ellipse class="glow" cx="50" cy="128" rx="54" ry="32" fill="#fff6a8" opacity=".55"/><path d="M18 112 Q50 48 82 112Z" fill="#ff7eb6"/><circle class="bulb" cx="50" cy="114" r="10" fill="#fff6a8"/>` },

    // ---- Market (room 4)
    { room: 4, deco: true, x: 4330, y: 50, w: 300, h: 100, svg: `<rect width="300" height="100" rx="20" fill="#ff5d8f"/><rect x="8" y="8" width="284" height="84" rx="14" fill="#fff"/><text x="150" y="68" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="48" fill="#ff5d8f">MARKET</text>` },
    { room: 4, id: 'produce', action: 'shop', shop: 'produce', x: 4030, y: 340, w: 210, h: 230,
      svg: `<rect x="10" y="30" width="190" height="180" rx="10" fill="#c98a4b"/><rect x="20" y="210" width="16" height="20" fill="#7a4a1f"/><rect x="174" y="210" width="16" height="20" fill="#7a4a1f"/>
        ${[40, 70, 100, 130, 160].map((x) => `<circle cx="${x}" cy="44" r="15" fill="#ef4b4b"/>`).join('')}<rect x="18" y="46" width="174" height="36" rx="6" fill="#e0a868"/>
        ${[40, 75, 110, 145, 175].map((x) => `<ellipse cx="${x}" cy="104" rx="18" ry="9" fill="#ffd23f" transform="rotate(-15 ${x} 104)"/>`).join('')}<rect x="18" y="106" width="174" height="36" rx="6" fill="#e0a868"/>
        ${[36, 66, 96, 126, 156].map((x) => `<path d="M${x} 168 l10 -26 l10 26Z" fill="#ff8a1f"/><path d="M${x + 10} 144 l-4 -10 M${x + 10} 144 l4 -10" stroke="#4caf50" stroke-width="4" stroke-linecap="round"/>`).join('')}<rect x="18" y="166" width="174" height="36" rx="6" fill="#e0a868"/>` },
    { room: 4, id: 'cooler', action: 'shop', shop: 'cooler', x: 4250, y: 250, w: 170, h: 320,
      surfaces: [{ x1: 4256, x2: 4414, top: 250 }],
      svg: `<rect width="170" height="316" rx="16" fill="#4aa3ff"/><rect x="10" y="30" width="150" height="270" rx="8" fill="#e9f6ff"/>
        <path d="M14 116 H156 M14 206 H156" stroke="#bcd8ea" stroke-width="6"/>
        ${[24, 60, 96, 128].map((x) => `<rect x="${x}" y="66" width="24" height="46" fill="#fff" stroke="#c9d6e3" stroke-width="2"/><rect x="${x}" y="78" width="24" height="14" fill="#4aa3ff"/>`).join('')}
        ${[22, 70, 118].map((x) => `<path d="M${x} 200 V176 L${x + 34} 166 V200Z" fill="#ffc94a"/>`).join('')}
        ${[26, 64, 102].map((x) => `<rect x="${x + 4}" y="236" width="26" height="58" rx="5" fill="#ff9f43"/>`).join('')}
        <rect class="door" x="10" y="30" width="150" height="270" rx="8" fill="#bfe6ff" opacity=".45"/><rect x="140" y="140" width="8" height="60" rx="4" fill="#fff"/><rect x="6" y="306" width="20" height="10" fill="#2f6fb8"/><rect x="144" y="306" width="20" height="10" fill="#2f6fb8"/>` },
    { room: 4, id: 'goods', action: 'shop', shop: 'goods', x: 4435, y: 250, w: 200, h: 320,
      surfaces: [{ x1: 4441, x2: 4629, top: 250 }],
      svg: `<rect width="200" height="316" rx="12" fill="#ff9f43"/><rect x="10" y="10" width="180" height="296" rx="6" fill="#fff3e0"/>
        <path d="M10 100 H190 M10 200 H190 M10 296 H190" stroke="#e8862a" stroke-width="10"/>
        ${[22, 64, 106, 148].map((x) => `<path d="M${x + 2} 54 Q${x} 46 ${x + 8} 48 H${x + 26} Q${x + 34} 46 ${x + 32} 54 L${x + 34} 94 Q${x + 17} 99 ${x} 94Z" fill="#f3e6cf" stroke="#d9c4a0" stroke-width="2"/>`).join('')}
        ${[22, 64, 106, 148].map((x, i) => `<rect x="${x}" y="170" width="36" height="24" rx="9" fill="${i % 2 ? '#7ec8ff' : '#ff9fc8'}"/>`).join('')}
        ${[22, 64, 106, 148].map((x) => `<rect x="${x}" y="260" width="36" height="30" rx="8" fill="#ffd23f"/><rect x="${x}" y="282" width="36" height="8" rx="4" fill="#3fbf8f"/>`).join('')}
        <rect x="6" y="306" width="20" height="10" fill="#b5651d"/><rect x="174" y="306" width="20" height="10" fill="#b5651d"/>` },
    { room: 4, id: 'checkout', action: 'register', x: 4650, y: 380, w: 300, h: 190,
      surfaces: [{ x1: 4675, x2: 4765, top: 440, tag: 'scan' }],
      svg: `<g transform="translate(116 0)"><rect x="14" y="20" width="76" height="42" rx="6" fill="#555b66"/><rect x="24" y="0" width="56" height="26" rx="4" fill="#3a3346"/><rect x="30" y="5" width="44" height="15" rx="2" fill="#7ee0c0"/>
        <g fill="#fff"><circle cx="30" cy="36" r="4"/><circle cx="44" cy="36" r="4"/><circle cx="58" cy="36" r="4"/><circle cx="72" cy="36" r="4"/><circle cx="30" cy="48" r="4"/><circle cx="44" cy="48" r="4"/><circle cx="58" cy="48" r="4"/><circle cx="72" cy="48" r="4" fill="#ffd23f"/></g></g>
        <path class="beam" d="M70 58 L38 10 H102Z" fill="#ff5d5d" opacity=".25"/>
        <rect x="20" y="52" width="100" height="10" rx="4" fill="#3a3346"/><rect class="laser" x="26" y="55" width="88" height="4" rx="2" fill="#ff3b3b"/>
        <rect y="60" width="300" height="130" rx="10" fill="#6a4bd6"/>` },
    // The front of the counter sits in front of the cashier.
    { room: 4, deco: true, z: 1140, x: 4650, y: 440, w: 300, h: 130,
      svg: `<rect width="300" height="130" rx="10" fill="#7b5cff"/><rect width="300" height="16" rx="8" fill="#b6a3ff"/><rect x="20" y="36" width="260" height="70" rx="10" fill="#9b7bff"/><path d="M60 70 h30 l8 20 h50 l10 -16 h-62" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="104" cy="98" r="5" fill="#fff"/><circle cx="144" cy="98" r="5" fill="#fff"/>` },
    // ---- School (room 5): two chalkboards and desks. Being here earns $1 a second.
    { room: 5, id: 'abc', action: 'board', x: 5040, y: 70, w: 440, h: 300, svg: boardSVG(ABC_ROWS, 54, 50, LATIN_FONT) },
    { room: 5, id: 'fidel', action: 'board', x: 5520, y: 70, w: 440, h: 300, svg: boardSVG(FIDEL_ROWS, 44, 40, ETHIOPIC_FONT) },
    { room: 5, id: 'desk1', x: 5110, y: 460, w: 160, h: 110, surfaces: [{ x1: 5114, x2: 5266, top: 460 }], svg: DESK },
    { room: 5, id: 'desk2', x: 5420, y: 460, w: 160, h: 110, surfaces: [{ x1: 5424, x2: 5576, top: 460 }], svg: DESK },
    { room: 5, id: 'desk3', x: 5730, y: 460, w: 160, h: 110, surfaces: [{ x1: 5734, x2: 5886, top: 460 }], svg: DESK },

    { room: 4, id: 'lamp4', action: 'lamp', x: 4170, y: 0, w: 100, h: 160,
      svg: `<path d="M50 0 V72" stroke="#5a4a6b" stroke-width="3"/><ellipse class="glow" cx="50" cy="128" rx="54" ry="32" fill="#fff6a8" opacity=".55"/><path d="M18 112 Q50 48 82 112Z" fill="#ff9f43"/><circle class="bulb" cx="50" cy="114" r="10" fill="#fff6a8"/>` },
  ];

  const surfaces = [];
  const furnById = {};

  /* ================= State ================= */
  const ents = [];
  const rooms = [{ dark: false }, { dark: false }, { dark: false }, { dark: false }, { dark: false }, { dark: false }];
  let money = 0;
  const prices = {};
  const rollPrices = () => { for (const k of MARKET_KINDS) prices[k] = 1 + Math.floor(Math.random() * 9); }; // $1 to $9
  rollPrices();
  const stock = {};
  const resetStock = () => { for (const k in STOCK) stock[k] = STOCK[k].start; };
  resetStock();
  let nextId = 1;
  let scale = 1, offY = 0, camX = 0, camTarget = null;
  const pointers = new Map();
  const byId = (id) => ents.find((e) => e.id === +id);

  /* ---------- Wardrobe: hangers of clothes to swap ---------- */
  const HOOKS_START = [
    { type: 'shirt', color: '#ff5d8f', pattern: 'stripes' },
    { type: 'dress', color: '#ffd23f', pattern: 'dots' },
    { type: 'shirt', color: '#3fbf8f', pattern: 'heart' },
  ];
  let hooks = HOOKS_START.map((g) => ({ ...g }));
  const validGarment = (g) => g && (g.type === 'shirt' || g.type === 'dress') && /^#[0-9a-f]{3,8}$/i.test(g.color)
    && ['plain', 'dots', 'stripes', 'heart'].includes(g.pattern);

  // One piece of clothing on a hanger (72 x 200, the hook at the top touches the rail).
  function garmentSVG(g) {
    const hanger = `<path d="M36 2 q7 0 7 6 q0 6 -7 8 V20" stroke="#9aa1ad" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M8 32 L36 20 L64 32" stroke="#9aa1ad" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    const body = g.type === 'dress'
      ? `<path d="M26 26 Q36 34 46 26 L54 34 L48 62 L68 168 Q36 176 4 168 L24 62 L18 34Z" fill="${g.color}"/>${patternSVG(g.pattern, 'hgown')}`
      : `<path d="M14 32 L26 26 Q36 34 46 26 L58 32 L70 50 L58 58 L56 54 V100 H16 V54 L14 58 L2 50Z" fill="${g.color}"/>${patternSVG(g.pattern, 'hshirt')}`;
    return svg(80, 200, `<g transform="translate(4 0)">${hanger + body}</g>`);
  }
  const renderHooks = () => hooks.forEach((g, i) => { furnById['hook' + i].el.innerHTML = garmentSVG(g); });
  // The hat shelf at the top of the open wardrobe: four spots, each holding a hat or nothing.
  const HATS_START = ['partyhat', 'crown', 'cap', 'bow'];
  let hatSlots = [...HATS_START];
  const validHat = (k) => k === null || (typeof k === 'string' && ART[k] && ART[k].wear != null);
  function hatSlotSVG(k) {
    if (!k) return svg(125, 80, '<ellipse cx="62" cy="76" rx="30" ry="4" fill="#000" opacity=".18"/>');
    const a = ART[k], s = Math.min(84 / a.w, 62 / a.h);
    return svg(125, 80, a.svg.replace('<svg ', `<svg x="${(125 - a.w * s) / 2}" y="${78 - a.h * s}" width="${a.w * s}" height="${a.h * s}" `));
  }
  const renderHats = () => hatSlots.forEach((k, i) => { furnById['hat' + i].el.innerHTML = hatSlotSVG(k); });
  function setWardrobe(open) {
    furnById.wardrobe.el.classList.toggle('opened', open);
    document.querySelectorAll('.closet').forEach((el) => el.classList.toggle('shown', open));
  }

  const isKid = (e) => e.kind.startsWith('kid-') && !e.a.fixed;
  function outfitOf(e) {
    if (e.outfit) return e.outfit;
    const c = PEOPLE[e.kind.slice(4)];
    return c.dress ? { type: 'dress', color: c.dress, pattern: c.dots ? 'dots' : 'plain' } : { type: 'shirt', color: c.shirt, pattern: 'plain' };
  }
  // Redraws a friend wearing their current outfit (a shirt keeps their own trousers).
  function dressChar(e) {
    const c = PEOPLE[e.kind.slice(4)], o = outfitOf(e);
    const look = o.type === 'dress'
      ? { ...c, dress: o.color, trim: c.trim || '#fff', dots: false, pattern: o.pattern }
      : { ...c, dress: null, shirt: o.color, pants: c.pants || '#34455e', pattern: o.pattern };
    e.el.innerHTML = personSVG(look) + '<span class="zzz">z</span>';
  }
  // The friend standing closest to the wardrobe is the one who tries things on.
  function nearestFriend() {
    let best = null, bd = Infinity;
    for (const e of ents) {
      if (!isKid(e) || e.drag || e.x > 1000) continue;
      const d = Math.abs(e.x - 175) + Math.abs(e.y - 560) * 0.5;
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  /* ================= Sound (synthesised, no files needed) ================= */
  let actx = null;
  let muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (_) { /* storage blocked */ }

  // iPhones mute web-page audio when the ring/silent switch is on, unless the page
  // declares it is playing media. iOS 17+: the Audio Session API. Older iOS: keep a
  // silent <audio> element looping, which moves the page into the "playback" category.
  const hasAudioSession = 'audioSession' in navigator;
  let silentEl = null;
  // Encodes mono samples (-1..1) as a 16-bit WAV and returns an object URL.
  // `peakTo` scales the loudest sample to that level (0 = leave as is).
  function wavUrl(samples, rate, peakTo = 0) {
    const n = samples.length;
    let k = 1;
    if (peakTo) {
      let peak = 0;
      for (let i = 0; i < n; i++) { const a = Math.abs(samples[i]); if (a > peak) peak = a; }
      if (peak > 0) k = peakTo / peak;
    }
    const v = new DataView(new ArrayBuffer(44 + n * 2));
    const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    str(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, samples[i] * k)) * 32767, true);
    return URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }));
  }
  const silentWavUrl = () => wavUrl(new Float32Array(4000), 8000); // half a second of silence
  function keepPlaybackSession() {
    if (hasAudioSession) {
      try { navigator.audioSession.type = 'playback'; } catch (_) { /* ignore */ }
      return;
    }
    try {
      if (!silentEl) {
        silentEl = new Audio(silentWavUrl());
        silentEl.loop = true;
        silentEl.setAttribute('playsinline', '');
      }
      if (silentEl.paused) silentEl.play().catch(() => { /* needs a later tap */ });
    } catch (_) { /* ignore */ }
  }

  function audio() {
    if (document.hidden) return;
    keepPlaybackSession();
    startMusic();
    if (!actx) {
      try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return; }
    }
    // Safari can also leave the context "interrupted" (calls, alarms, app switches).
    if (actx.state !== 'running') { const p = actx.resume(); if (p && p.catch) p.catch(() => {}); }
  }
  function tone(f, dur, type = 'sine', vol = 0.16, f2 = null, delay = 0) {
    if (!actx || muted) return;
    const t = actx.currentTime + delay;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(actx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  // Speaks a word with the device's built-in voice (nothing downloaded). Returns false when it can't,
  // for example when there's no voice for that language (lang is 'en' or 'am').
  let lastWord = null; // keeps the utterance alive until it's spoken (some browsers drop unreferenced ones)
  function say(text, lang) {
    if (muted || !text || !('speechSynthesis' in window)) return false;
    try {
      const voice = speechSynthesis.getVoices().find((v) => (v.lang || '').toLowerCase().startsWith(lang));
      if (!voice && lang !== 'en') return false;
      // iPhone can drop a word spoken straight after cancel(), so only cancel when something is still talking.
      if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
      speechSynthesis.resume(); // iPhone can leave speech stuck "paused" after the app was in the background
      const u = new SpeechSynthesisUtterance(text);
      u.lang = voice ? voice.lang : 'en-US';
      if (voice) u.voice = voice;
      u.rate = 0.8;
      u.pitch = 1.15;
      u.volume = 1;
      lastWord = u;
      speechSynthesis.speak(u);
      return true;
    } catch (_) { return false; }
  }
  // iPhone only lets a page talk after it has spoken once during a tap (touchend / click).
  // So on those taps, say a silent word until speech has really started once.
  let speechReady = false;
  function unlockSpeech() {
    if (speechReady || muted || !('speechSynthesis' in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      u.addEventListener('start', () => { speechReady = true; });
      u.addEventListener('end', () => { speechReady = true; });
      lastWord = u;
      speechSynthesis.speak(u);
    } catch (_) { /* ignore */ }
  }
  for (const evt of ['touchend', 'click']) addEventListener(evt, unlockSpeech, { passive: true });
  // Some browsers load their voice list late; asking early gets it ready.
  try { if ('speechSynthesis' in window) speechSynthesis.getVoices(); } catch (_) { /* ignore */ }

  let lastLand = 0;
  const sfx = {
    pick: () => tone(480, 0.09, 'sine', 0.14, 900),
    land: () => { const n = performance.now(); if (n - lastLand > 90) { lastLand = n; tone(210, 0.12, 'triangle', 0.16, 110); } },
    chomp: () => { for (let i = 0; i < 3; i++) tone(260 - i * 30, 0.07, 'square', 0.05, 140, i * 0.13); },
    sparkle: () => [880, 1175, 1568].forEach((f, i) => tone(f, 0.2, 'sine', 0.09, null, i * 0.07)),
    spawn: () => tone(330, 0.16, 'sine', 0.14, 880),
    click: () => tone(1400, 0.04, 'square', 0.05),
    ding: () => { tone(1320, 0.5, 'sine', 0.1); tone(1760, 0.4, 'sine', 0.05, null, 0.05); },
    giggle: () => [700, 900, 760, 980].forEach((f, i) => tone(f, 0.07, 'sine', 0.08, f * 1.2, i * 0.07)),
    meow: () => tone(700, 0.35, 'sawtooth', 0.04, 420),
    pop: () => tone(rand(700, 1000), 0.07, 'sine', 0.13, 1800),
    splash: () => { tone(500, 0.3, 'triangle', 0.1, 140); for (let i = 0; i < 4; i++) tone(rand(500, 1100), 0.08, 'sine', 0.06, rand(1200, 1800), 0.08 + i * 0.07); },
    beep: () => { tone(1760, 0.1, 'square', 0.06); tone(2350, 0.12, 'square', 0.05, null, 0.12); },
    kaching: () => { tone(1320, 0.08, 'triangle', 0.1); tone(2640, 0.4, 'sine', 0.08, null, 0.08); },
    empty: () => { tone(420, 0.18, 'triangle', 0.13, 300); tone(300, 0.28, 'triangle', 0.13, 200, 0.2); },
    water: () => { for (let i = 0; i < 6; i++) tone(rand(900, 1500), 0.06, 'sine', 0.05, rand(1600, 2200), i * 0.06); },
  };

  /* ================= Background music =================
   * Public-domain classical melodies played on a soft synthesised music box.
   * Notes are written "Name+octave:beats", e.g. "F#5:.5"; "-" is a rest.
   */
  const seq = (s) => s.trim().split(/\s+/).map((t) => { const [n, d] = t.split(':'); return [n === '-' ? null : n, +d]; });
  const freq = (n) => {
    const m = /^([A-G])([#b]?)(\d)$/.exec(n);
    const semi = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return 440 * Math.pow(2, (semi + (+m[3] + 1) * 12 - 69) / 12);
  };
  const twice = (s) => s + ' ' + s;

  const PIECES = [
    { // Mozart: theme of the "Ah vous dirai-je, maman" variations (Twinkle Twinkle)
      bpm: 100,
      melody: seq(`C5:1 C5:1 G5:1 G5:1 A5:1 A5:1 G5:2 F5:1 F5:1 E5:1 E5:1 D5:1 D5:1 C5:2
                   G5:1 G5:1 F5:1 F5:1 E5:1 E5:1 D5:2 G5:1 G5:1 F5:1 F5:1 E5:1 E5:1 D5:2
                   C5:1 C5:1 G5:1 G5:1 A5:1 A5:1 G5:2 F5:1 F5:1 E5:1 E5:1 D5:1 D5:1 C5:2`),
      bass: seq(`C3:2 C3:2 F3:2 C3:2 F3:2 C3:2 G3:2 C3:2 C3:2 F3:2 C3:2 G3:2
                 C3:2 F3:2 C3:2 G3:2 C3:2 C3:2 F3:2 C3:2 F3:2 C3:2 G3:2 C3:2`),
    },
    { // Bach (attr.) / Petzold: Minuet in G
      bpm: 126,
      melody: seq(`D5:1 G4:.5 A4:.5 B4:.5 C5:.5 D5:1 G4:1 G4:1 E5:1 C5:.5 D5:.5 E5:.5 F#5:.5 G5:1 G4:1 G4:1
                   C5:1 D5:.5 C5:.5 B4:.5 A4:.5 B4:1 C5:.5 B4:.5 A4:.5 G4:.5 F#4:1 G4:.5 A4:.5 B4:.5 G4:.5 A4:3
                   D5:1 G4:.5 A4:.5 B4:.5 C5:.5 D5:1 G4:1 G4:1 E5:1 C5:.5 D5:.5 E5:.5 F#5:.5 G5:1 G4:1 G4:1
                   C5:1 D5:.5 C5:.5 B4:.5 A4:.5 B4:1 C5:.5 B4:.5 A4:.5 G4:.5 A4:1 B4:.5 A4:.5 G4:.5 F#4:.5 G4:3`),
      bass: seq(`G3:3 B3:3 C4:3 B3:3 A3:3 G3:3 D3:3 F#3:3
                 G3:3 B3:3 C4:3 B3:3 A3:3 G3:3 D3:3 G3:3`),
    },
    { // Brahms: Lullaby (Wiegenlied, Op. 49 No. 4)
      bpm: 80,
      melody: seq(`E5:.5 E5:.5 G5:2 E5:.5 E5:.5 G5:2 E5:.5 G5:.5 C6:1 B5:1.5 A5:.5 A5:1 G5:2
                   D5:.5 E5:.5 F5:2 D5:.5 E5:.5 F5:2 D5:.5 F5:.5 B5:1 A5:1 G5:1 B5:1 C6:2
                   C5:.5 C5:.5 C6:2 A5:.5 F5:.5 G5:2 E5:.5 C5:.5 F5:1 G5:1 A5:1 G5:2
                   C5:.5 C5:.5 C6:2 A5:.5 F5:.5 G5:2 E5:.5 C5:.5 F5:1 E5:1 D5:1 C5:3`),
      bass: seq(`-:1 C4:3 C4:3 C4:3 G3:3
                 G3:3 G3:3 G3:3 G3:2 C4:2
                 C4:3 F3:3 C4:3 G3:3
                 C4:3 F3:3 C4:3 G3:2 C4:2`),
    },
    { // Beethoven: Für Elise (opening theme), played twice
      bpm: 92,
      melody: seq(twice(`E5:.25 D#5:.25 E5:.25 D#5:.25 E5:.25 B4:.25 D5:.25 C5:.25 A4:.75 C4:.25 E4:.25 A4:.25
                         B4:.75 E4:.25 G#4:.25 B4:.25 C5:.75 E4:.25 E5:.25 D#5:.25 E5:.25 D#5:.25 E5:.25 B4:.25
                         D5:.25 C5:.25 A4:.75 C4:.25 E4:.25 A4:.25 B4:.75 E4:.25 C5:.25 B4:.25 A4:1.5`)),
      bass: seq(twice(`-:2 A3:1.5 E3:1.5 A3:1.5 -:1.5 A3:1.5 E3:1.5 A3:1.5`)),
    },
  ];

  const MUSIC_KEY = 'pocket-town-music';
  const music = { on: true, el: null };
  try { music.on = localStorage.getItem(MUSIC_KEY) !== '0'; } catch (_) { /* storage blocked */ }

  // One music-box note: a sine with a quiet octave overtone and a gentle decay.
  function pluck(ctx, dest, f, t, dur, vol) {
    const ring = Math.max(dur * 1.8, 0.6);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
    g.connect(dest);
    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.value = f;
    o1.connect(g);
    const o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o2.type = 'triangle';
    o2.frequency.value = f * 2;
    g2.gain.value = 0.12;
    o2.connect(g2);
    g2.connect(g);
    for (const o of [o1, o2]) { o.start(t); o.stop(t + ring + 0.05); }
  }

  // Records the whole playlist once into a WAV (about two minutes) and plays it on a
  // looping <audio> element. Media elements are the most reliable way to play long
  // music on iPhone, and they keep playing when the ring/silent switch is on.
  function renderMusic() {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) return Promise.resolve(null);
    const rate = 22050, GAP = 2.5;
    const beats = (notes) => notes.reduce((sum, [, d]) => sum + d, 0);
    let total = 0.3;
    const plan = PIECES.map((p) => {
      const spb = 60 / p.bpm, start = total;
      total += Math.max(beats(p.melody), beats(p.bass)) * spb + GAP;
      return { p, spb, start };
    });
    const oc = new OAC(1, Math.ceil(total * rate), rate);
    const lp = oc.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3200;
    lp.connect(oc.destination);
    for (const { p, spb, start } of plan) {
      for (const [notes, vol] of [[p.melody, 0.3], [p.bass, 0.17]]) {
        let t = start;
        for (const [n, b] of notes) { if (n) pluck(oc, lp, freq(n), t, b * spb, vol); t += b * spb; }
      }
    }
    return new Promise((resolve, reject) => {
      oc.oncomplete = (e) => resolve(wavUrl(e.renderedBuffer.getChannelData(0), rate, 0.32));
      const r = oc.startRendering(); // a promise in newer browsers, nothing in older Safari
      if (r && r.catch) r.catch(reject);
    });
  }

  function startMusic() {
    if (!music.el || muted || !music.on || document.hidden || !music.el.paused) return;
    const p = music.el.play();
    if (p && p.catch) p.catch(() => { /* not allowed yet: the next tap will try again */ });
  }
  function stopMusic() {
    if (music.el && !music.el.paused) music.el.pause();
  }

  renderMusic().then((url) => {
    if (!url) return;
    const el = new Audio(url);
    el.loop = true;
    el.preload = 'auto';
    el.setAttribute('playsinline', '');
    music.el = el;
    if ('mediaSession' in navigator && window.MediaMetadata) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: 'Pocket Town music', artist: 'Mozart · Bach · Brahms · Beethoven' });
    }
    startMusic(); // plays now if the player has already tapped (otherwise on the next tap)
  }).catch(() => { /* no music on this browser; the game still works */ });

  // Pause when the app is in the background; carry on when it comes back.
  addEventListener('visibilitychange', () => {
    if (document.hidden) { stopMusic(); if (silentEl) silentEl.pause(); }
    else if (actx) audio();
  });
  // iOS only unlocks audio inside certain gestures, so try on these too.
  for (const evt of ['touchend', 'click', 'keydown']) addEventListener(evt, audio, { passive: true });

  /* ================= World building ================= */
  function buildWorld() {
    for (let i = 0; i < rooms.length; i++) {
      const r = document.createElement('div');
      r.className = `room room-${i}`;
      r.style.left = i * 1000 + 'px';
      r.innerHTML = i ? `<div class="floor"></div><button class="room-lock" data-room="${i}" hidden><b>🔒</b><span></span></button>` : '<div class="floor"></div>';
      world.appendChild(r);
    }
    for (const f of FURN) {
      const el = document.createElement('div');
      el.className = (f.deco ? 'deco' : 'furn') + (f.action ? ' tappable' : '') + (f.cls ? ' ' + f.cls : '');
      Object.assign(el.style, { left: f.x + 'px', top: f.y + 'px', width: f.w + 'px', height: f.h + 'px', zIndex: f.z || 1 });
      el.innerHTML = svg(f.w, f.h, f.svg);
      if (f.id) { el.dataset.f = f.id; furnById[f.id] = { ...f, el }; }
      for (const s of f.surfaces || []) surfaces.push(s);
      world.appendChild(el);
    }
    // Inside the wardrobe: three hangers and the hat shelf, shown when the doors are open.
    const closet = hooks.map((_, i) => ({ id: 'hook' + i, action: 'hook', i, room: 0, x: 55 + i * 80, y: 288, w: 80, h: 200 }));
    hatSlots.forEach((_, i) => closet.push({ id: 'hat' + i, action: 'hat', i, room: 0, x: 50 + (i % 2) * 125, y: 114 + Math.floor(i / 2) * 82, w: 125, h: 80 }));
    for (const f of closet) {
      const el = document.createElement('div');
      el.className = 'furn tappable closet';
      Object.assign(el.style, { left: f.x + 'px', top: f.y + 'px', width: f.w + 'px', height: f.h + 'px', zIndex: 2 });
      el.dataset.f = f.id;
      furnById[f.id] = { ...f, el };
      world.appendChild(el);
    }
    renderHats();
    renderHooks();
    const pb = document.createElement('div');
    pb.className = 'priceboard';
    pb.id = 'priceboard';
    Object.assign(pb.style, { left: '4660px', top: '130px', width: '320px', height: '210px' }); // low enough to clear the corner buttons
    world.appendChild(pb);
    renderPrices();
    for (const [k, s] of Object.entries(STOCK)) {
      const b = document.createElement('div');
      b.className = 'badge';
      b.id = 'stock-' + k;
      Object.assign(b.style, { left: s.x + 'px', top: s.y + 'px' });
      world.appendChild(b);
    }
    for (let i = 0; i < rooms.length; i++) {
      const s = document.createElement('div');
      s.className = 'shade' + (i === 2 ? ' garden' : '');
      s.style.left = i * 1000 + 'px';
      s.id = 'shade' + i;
      world.appendChild(s);
    }
  }

  /* ================= Entities ================= */
  function makeEnt(kind, x, y, id) {
    const a = ART[kind];
    const el = document.createElement('div');
    el.className = 'ent ' + (a.char ? 'char' : 'item');
    el.style.width = a.w + 'px';
    el.style.height = a.h + 'px';
    el.innerHTML = a.svg + (a.char ? '<span class="zzz">z</span>' : '');
    const e = {
      id: id || nextId++, kind, a, el, x, y,
      vx: 0, vy: 0, falling: false, floorY: y, attachedTo: null, slot: null,
      drag: false, tag: null, lastT: '', lastZ: -1,
    };
    el.dataset.id = e.id;
    world.appendChild(el);
    ents.push(e);
    return e;
  }

  function removeEnt(e) {
    const i = ents.indexOf(e);
    if (i >= 0) ents.splice(i, 1);
    for (const o of ents) if (o.attachedTo === e.id) { o.attachedTo = null; settle(o); }
    e.el.classList.add('gone');
    setTimeout(() => e.el.remove(), 320);
  }

  function zOf(e) {
    if (e.drag) return 100000;
    if (e.attachedTo) { const p = byId(e.attachedTo); return p ? zOf(p) + 1 : 10; }
    if (e.tag === 'bath' && !e.a.char && !e.falling) return 1060; // floating in front of the water
    return Math.round(e.y) * 2 + (e.a.char ? 0 : 1);
  }

  function place(e) {
    const t = `translate(${(e.x - e.a.w / 2).toFixed(1)}px,${(e.y - e.a.h).toFixed(1)}px)`;
    if (t !== e.lastT) { e.el.style.transform = t; e.lastT = t; }
    const z = zOf(e);
    if (z !== e.lastZ) { e.el.style.zIndex = z; e.lastZ = z; }
  }

  function bump(el, cls, ms = 450) {
    el.classList.remove(cls);
    void el.offsetWidth; // restart the CSS animation
    el.classList.add(cls);
    clearTimeout(el['_t' + cls]);
    el['_t' + cls] = setTimeout(() => el.classList.remove(cls), ms);
  }

  function fx(x, y, text, color) {
    const d = document.createElement('div');
    d.className = 'fx';
    d.textContent = text;
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    if (color) d.style.color = color;
    world.appendChild(d);
    setTimeout(() => d.remove(), 1150);
  }

  // Soap bubbles float up from the bath and pop when tapped.
  function bubble(x, y) {
    if (world.querySelectorAll('.bubble').length >= 30) return;
    const b = document.createElement('div');
    const size = rand(28, 64);
    b.className = 'bubble';
    Object.assign(b.style, { left: x + 'px', top: y + 'px', width: size + 'px', height: size + 'px' });
    b.style.setProperty('--dx', rand(-80, 80).toFixed(0) + 'px');
    b.style.animationDuration = rand(4, 7).toFixed(1) + 's';
    b.addEventListener('animationend', () => b.remove());
    world.appendChild(b);
  }
  function popBubble(b) {
    if (b.classList.contains('popped')) return;
    b.classList.add('popped');
    sfx.pop();
    setTimeout(() => b.remove(), 200);
  }
  const bubbles = (n, x1, x2, y) => { for (let i = 0; i < n; i++) setTimeout(() => bubble(rand(x1, x2), y + rand(-10, 10)), i * 120); };

  function spawn(kind, x, y, vx, vy) {
    const e = makeEnt(kind, x, y);
    e.vx = vx; e.vy = vy;
    e.falling = true;
    e.floorY = rand(FLOOR_MIN + 5, FLOOR_MIN + 60);
    place(e);
    bump(e.el, 'pop', 400);
    enforceCap();
    return e;
  }

  function enforceCap() {
    const items = ents.filter((e) => !e.a.char);
    if (items.length <= MAX_ITEMS) return;
    const victim = items.find((e) => !e.attachedTo && !e.drag);
    if (victim) removeEnt(victim);
  }

  /* ---------- Physics: falling onto surfaces or the floor ---------- */
  function landed(e, tag, quiet) {
    e.falling = false; e.vx = 0; e.vy = 0;
    e.tag = tag || null;
    if (e.tag === 'scan' && !e.a.char && checkout(e)) return;
    if (e.a.char) e.el.classList.toggle('sleep', e.tag === 'bed');
    if (e.tag === 'bath') {
      if (!e.a.char) e.y = FLOAT_Y; // toys float on top of the water
      if (!quiet) { sfx.splash(); bubbles(e.a.char ? 6 : 3, e.x - 60, e.x + 60, 450); }
    }
    if (!quiet) { bump(e.el, 'land', 320); if (e.tag !== 'bath') sfx.land(); }
  }

  function settle(e) {
    if (e.y >= FLOOR_MIN) { e.y = Math.min(e.y, FLOOR_MAX); landed(e, null); return; }
    const s = surfaces.find((s) => e.x >= s.x1 && e.x <= s.x2 && Math.abs(e.y - s.top) < 14);
    if (s) { e.y = s.top; landed(e, s.tag); return; }
    e.falling = true; e.vy = 0; e.vx = 0;
    e.floorY = rand(FLOOR_MIN + 5, FLOOR_MIN + 35);
    e.el.classList.remove('sleep');
  }

  function fall(e) {
    const ny = e.y + e.vy;
    e.vy = Math.min(e.vy + GRAV, 28);
    e.x = clamp(e.x + e.vx, 20, W - 20);
    if (e.vy > 0) {
      let hit = null;
      for (const s of surfaces) {
        if (e.x >= s.x1 && e.x <= s.x2 && e.y <= s.top && ny >= s.top && (!hit || s.top < hit.top)) hit = s;
      }
      if (hit) { e.y = hit.top; landed(e, hit.tag); return; }
      if (ny >= e.floorY) { e.y = e.floorY; landed(e, null); return; }
    }
    e.y = ny;
  }

  function follow(e) {
    const p = byId(e.attachedTo);
    const s = p && p.a.slots[e.slot];
    if (!s) { e.attachedTo = null; e.slot = null; settle(e); return; }
    e.x = p.x + s.x;
    e.y = e.slot === 'head' ? p.y + s.y + e.a.wear : p.y + s.y + e.a.h / 2;
  }

  /* ---------- Dropping an item onto a friend ---------- */
  function tryInteract(e) {
    const cx = e.x, cy = e.y - e.a.h / 2;
    let best = null, bestD = Infinity, act = null;
    for (const c of ents) {
      if (!c.a.char || c === e || c.drag) continue;
      const S = c.a.slots;
      const cands = [];
      if (e.a.food && S.mouth) cands.push(['eat', S.mouth, 58]);
      if (e.a.wear != null && S.head) cands.push(['head', { x: S.head.x, y: S.head.y + 18 }, 62]);
      if (S.hand) cands.push(['hand', S.hand, 55]);
      for (const [a, pt, r] of cands) {
        const d = Math.hypot(cx - (c.x + pt.x), cy - (c.y + pt.y));
        if (d < r && d < bestD) { bestD = d; best = c; act = a; }
      }
    }
    if (!best) return false;
    const c = best;

    if (act === 'eat') {
      removeEnt(e);
      bump(c.el, 'chomp', 900);
      sfx.chomp();
      if (c.kind === 'cat') setTimeout(sfx.meow, 500);
      setTimeout(() => fx(c.x + c.a.slots.mouth.x, c.y + c.a.slots.mouth.y - 40, '♥', '#ff5d8f'), 350);
      return true;
    }

    const prev = ents.find((o) => o.attachedTo === c.id && o.slot === act);
    if (prev) { prev.attachedTo = null; prev.slot = null; prev.falling = true; prev.vx = rand(-5, 5); prev.vy = -9; prev.floorY = rand(FLOOR_MIN + 5, FLOOR_MIN + 40); }
    e.attachedTo = c.id;
    e.slot = act;
    follow(e);
    bump(e.el, 'pop', 400);
    if (act === 'head') { sfx.sparkle(); fx(c.x + c.a.slots.head.x, c.y + c.a.slots.head.y, '✨'); }
    else sfx.pick();
    return true;
  }

  /* ================= Furniture taps ================= */
  function toggleDark(i) {
    rooms[i].dark = !rooms[i].dark;
    applyRooms();
  }
  function applyRooms() {
    rooms.forEach((r, i) => document.getElementById('shade' + i).classList.toggle('on', r.dark));
    furnById.lamp0.el.classList.toggle('off', rooms[0].dark);
    furnById.lamp1.el.classList.toggle('off', rooms[1].dark);
    furnById.sun.el.classList.toggle('off', rooms[2].dark);
    furnById.lamp3.el.classList.toggle('off', rooms[3].dark);
    furnById.lamp4.el.classList.toggle('off', rooms[4].dark);
  }

  /* ---------- Limited supplies ---------- */
  // A number shows how many are left; when it runs out the badge turns into a red cart.
  function showStock(k) {
    const b = document.getElementById('stock-' + k);
    b.textContent = stock[k] > 0 ? stock[k] : '🛒';
    b.classList.toggle('empty', stock[k] <= 0);
  }
  const showAllStock = () => Object.keys(STOCK).forEach(showStock);
  function take(k) {
    if (stock[k] > 0) { stock[k]--; showStock(k); return true; }
    const s = STOCK[k];
    bump(document.getElementById('stock-' + k), 'shake', 500);
    fx(s.x, s.y - 40, '🛒', '#ff5d5d');
    sfx.empty();
    return false;
  }
  // Money (earned at school) shows in the corner.
  function showMoney() { $('#money b').textContent = money; }
  // The market's price board lists every item with its price.
  function renderPrices() {
    $('#priceboard').innerHTML = MARKET_KINDS.map((k) => `<div class="pr"><span class="pi">${ART[k].svg}</span><b>$${prices[k]}</b></div>`).join('');
  }

  // Dropping a market item on the scanner: if there's enough money, pay for it,
  // put it in the bag and fill up the supply at home. If not, it hops back off.
  function checkout(e) {
    const r = restocks(e.kind);
    if (!r || !(e.kind in prices)) return false;
    const price = prices[e.kind];
    if (money < price) {
      e.falling = true; e.vy = -10; e.vx = -9; e.tag = null;
      e.floorY = rand(FLOOR_MIN + 10, FLOOR_MIN + 50);
      fx(e.x, e.y - e.a.h - 10, `$${price}`, '#ff5d5d');
      bump($('#money'), 'shake', 500);
      sfx.empty();
      return true;
    }
    money -= price;
    showMoney();
    fx(4970, 320, `-$${price}`, '#ff5d5d');
    const [k, n] = r;
    stock[k] = Math.min(STOCK_MAX, stock[k] + n);
    showStock(k);
    bump(document.getElementById('stock-' + k), 'grow', 450);
    bump(furnById.checkout.el, 'scan', 350);
    sfx.beep();
    fx(e.x, e.y - e.a.h - 10, `${STOCK[k].icon}+${n}`, '#3fbf8f');
    setTimeout(() => removeEnt(e), 150);
    saveSoon();
    return true;
  }

  const ACTIONS = {
    wardrobe(f) { setWardrobe(!f.el.classList.contains('opened')); sfx.click(); },
    // Swap hats: the nearest friend puts on the shelf's hat, and the hat they had goes on the shelf.
    hat(f) {
      const e = nearestFriend();
      if (!e) { fx(f.x + 27, f.y + 10, '🙋'); sfx.empty(); return; }
      const worn = ents.find((o) => o.attachedTo === e.id && o.slot === 'head');
      const want = hatSlots[f.i];
      if (!want && !worn) return;
      hatSlots[f.i] = worn ? worn.kind : null;
      if (worn) removeEnt(worn);
      if (want) {
        const h = makeEnt(want, e.x, e.y);
        h.attachedTo = e.id;
        h.slot = 'head';
        follow(h);
        place(h);
        bump(h.el, 'pop', 400);
      }
      renderHats();
      bump(e.el, 'hop', 460);
      sfx.sparkle();
      fx(e.x, e.y - e.a.h - 10, '✨');
    },
    // Swap: the nearest friend puts on what's on the hanger, and their old clothes go on the hanger.
    hook(f) {
      const e = nearestFriend();
      if (!e) { fx(f.x + 36, f.y + 40, '🙋'); sfx.empty(); return; }
      const old = outfitOf(e);
      e.outfit = hooks[f.i];
      hooks[f.i] = old;
      dressChar(e);
      renderHooks();
      bump(e.el, 'hop', 460);
      sfx.sparkle();
      fx(e.x, e.y - e.a.h - 10, '✨');
    },
    toybox(f) { bump(f.el, 'open', 500); spawn(pick(TOYS), 395, 470, rand(-5, 5), rand(-17, -12)); sfx.spawn(); },
    fridge(f) { bump(f.el, 'open', 700); if (!take('fridge')) return; spawn(pick(FOODS), 1150, 430, rand(4, 8), rand(-9, -5)); sfx.spawn(); },
    oven() {
      if (!take('oven')) return;
      spawn(pick(BAKES), 1485, 480, rand(-5, 5), rand(-16, -11));
      sfx.ding();
      fx(1482, 340, '♨', '#fff');
    },
    lamp(f) { toggleDark(f.room); sfx.click(); },
    sun() { toggleDark(2); sfx.sparkle(); },
    tree() { spawn('apple', 2220 + rand(-100, 100), 300, 0, 0); },
    bush() { spawn('flower', 2855 + rand(-40, 40), 520, rand(-6, 6), rand(-14, -10)); sfx.spawn(); },
    shop(f) { bump(f.el, 'open', 600); spawn(pick(MARKET[f.shop]), f.x + f.w / 2 + rand(-40, 40), f.y + 120, rand(-6, 6), rand(-12, -8)); sfx.spawn(); },
    register() { sfx.kaching(); fx(4818, 360, '🪙'); },
    // Tapping a chalkboard makes one of its letters light up.
    // ...and a voice says it.
    board(f) {
      const l = pick([...f.el.querySelectorAll('.ltr')]);
      const ch = l.textContent;
      l.classList.add('lit');
      setTimeout(() => l.classList.remove('lit'), 900);
      fx(f.x + 220, f.y + 30, ch, '#ffd23f');
      sfx.click();
      if (f.id === 'abc') say(ch.toLowerCase() === 'a' ? 'ay' : ch, 'en');
      else if (!say(ch, 'am')) say(FIDEL_SAY[ch] || '', 'en');
    },
    sink(f) { bump(f.el, 'open', 700); if (!take('sink')) return; spawn(pick(BATH), 3180, 520, rand(-6, 6), rand(-15, -11)); sfx.spawn(); },
    tub() { sfx.water(); bubbles(8, 3540, 3860, 450); },
  };

  function tapFurniture(id) {
    const f = furnById[id];
    if (!f) return;
    bump(f.el, 'wiggle', 420);
    if (f.action) ACTIONS[f.action](f);
  }

  /* ================= Room locks: answer a question to open the next room (resets every day) ================= */
  const LOCK_KEY = 'pocket-town-locks';
  const ROOM_NAMES = ['Bedroom', 'Kitchen', 'Garden', 'Bathroom', 'Market', 'School'];
  const dayStr = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const locks = (() => {
    let l = null;
    try { l = JSON.parse(localStorage.getItem(LOCK_KEY)); } catch (_) { /* ignore */ }
    return l && l.date === dayStr() ? l : { date: dayStr(), upTo: 0 };
  })();
  function showLocks() {
    document.querySelectorAll('.dot').forEach((d) => d.classList.toggle('locked', +d.dataset.room > locks.upTo));
    document.querySelectorAll('.room-lock').forEach((el) => {
      const i = +el.dataset.room;
      el.hidden = i <= locks.upTo;
      el.querySelector('span').innerHTML = i === locks.upTo + 1 ? `Answer a question<br>to open the ${ROOM_NAMES[i]}` : `Open the ${ROOM_NAMES[locks.upTo + 1]} first`;
    });
  }
  let lockAsk = null;
  function askToOpen(i) {
    if (i >= rooms.length || lockAsk) return;
    const box = $('#lockbox');
    box.querySelector('.lock-title').textContent = `🔒 The ${ROOM_NAMES[i]} is locked`;
    box.hidden = false;
    sfx.click();
    lockAsk = Ask.mount(box.querySelector('.lock-ask'), {
      next: QBank.maki,
      sfx: (n) => (n === 'right' ? sfx.sparkle() : n === 'wrong' ? sfx.meow() : sfx.click()),
      onRight() {
        closeLock();
        locks.upTo = Math.max(locks.upTo, i);
        try { localStorage.setItem(LOCK_KEY, JSON.stringify(locks)); } catch (_) { /* ignore */ }
        showLocks();
        sfx.ding();
        goRoom(i);
      },
    });
  }
  function closeLock() {
    if (lockAsk) lockAsk.destroy();
    lockAsk = null;
    $('#lockbox').hidden = true;
  }

  /* ================= Camera ================= */
  const viewW = () => innerWidth / scale;
  function clampCam() {
    const max = W - viewW();
    // Locked rooms: the camera stops at the last open room.
    const lim = Math.max(0, Math.min(max, (locks.upTo + 1) * 1000 - viewW()));
    camX = max < 0 ? max / 2 : clamp(camX, 0, lim);
  }
  function applyCam() {
    world.style.transform = `translate(${(-camX * scale).toFixed(1)}px,${offY.toFixed(1)}px) scale(${scale})`;
  }
  const currentRoom = () => clamp(Math.round((camX + viewW() / 2 - 500) / 1000), 0, rooms.length - 1);
  function goRoom(i) {
    i = clamp(i, 0, rooms.length - 1);
    if (i > locks.upTo) { askToOpen(locks.upTo + 1); return; }
    camTarget = i * 1000 + 500 - viewW() / 2;
    audio();
    sfx.click();
  }
  function resize() {
    const portrait = innerHeight > innerWidth;
    scale = portrait ? Math.min(innerHeight / H, innerWidth / 600) : innerHeight / H;
    offY = (innerHeight - H * scale) / 2;
    $('#rotate').hidden = !portrait || rotateDismissed;
    clampCam();
    applyCam();
  }
  let rotateDismissed = true; // the "turn sideways" tip shows briefly once the game starts
  function showRotateTip() {
    rotateDismissed = false;
    resize();
    setTimeout(() => { rotateDismissed = true; $('#rotate').hidden = true; }, 6000);
  }

  function updateUI() {
    const r = currentRoom();
    document.querySelectorAll('.dot').forEach((d) => d.classList.toggle('active', +d.dataset.room === r));
    $('#prev').disabled = camX <= 1;
    $('#next').disabled = camX >= W - viewW() - 1;
  }

  /* ================= Input ================= */
  const toWorld = (cx, cy) => ({ x: cx / scale + camX, y: (cy - offY) / scale });

  stage.addEventListener('pointerdown', (ev) => {
    audio();
    const bub = ev.target.closest('.bubble');
    if (bub) { popBubble(bub); return; }
    const p = toWorld(ev.clientX, ev.clientY);
    const entEl = ev.target.closest('.ent');
    const e = entEl && byId(entEl.dataset.id);
    if (e && e.a.fixed) { bump(e.el, 'hop', 460); sfx.giggle(); return; } // can't be carried off
    if (e && !e.drag && !e.el.classList.contains('gone')) {
      if (e.attachedTo) { e.attachedTo = null; e.slot = null; }
      e.drag = true; e.falling = false; e.vx = e.vy = 0; e.tag = null;
      e.el.classList.add('dragging');
      e.el.classList.remove('sleep');
      sfx.pick();
      pointers.set(ev.pointerId, { type: 'ent', e, dx: e.x - p.x, dy: e.y - p.y, cx: ev.clientX, cy: ev.clientY, sx: ev.clientX, sy: ev.clientY, moved: 0 });
    } else {
      const fEl = ev.target.closest('.furn');
      pointers.set(ev.pointerId, { type: 'pan', sx: ev.clientX, sy: ev.clientY, startCam: camX, moved: 0, furn: fEl ? fEl.dataset.f : null });
      camTarget = null;
    }
    try { stage.setPointerCapture(ev.pointerId); } catch (_) { /* ignore */ }
  });

  stage.addEventListener('pointermove', (ev) => {
    const p = pointers.get(ev.pointerId);
    if (!p) return;
    p.moved = Math.max(p.moved, Math.abs(ev.clientX - p.sx) + Math.abs(ev.clientY - p.sy));
    if (p.type === 'ent') { p.cx = ev.clientX; p.cy = ev.clientY; }
    else if (p.type === 'pan') {
      const first = [...pointers.values()].find((q) => q.type === 'pan');
      if (first === p) { camX = p.startCam - (ev.clientX - p.sx) / scale; clampCam(); }
    }
  });

  function endPointer(ev) {
    const p = pointers.get(ev.pointerId);
    if (!p) return;
    pointers.delete(ev.pointerId);
    if (p.type === 'ent') {
      const e = p.e;
      e.drag = false;
      e.el.classList.remove('dragging');
      if (p.moved < 8 && e.a.char) {
        e.drag = false;
        settle(e);
        bump(e.el, 'hop', 460);
        e.kind === 'cat' ? sfx.meow() : sfx.giggle();
      } else if (e.a.char || !tryInteract(e)) {
        settle(e);
      }
      saveSoon();
    } else if (p.type === 'pan' && p.moved < 10 && p.furn) {
      tapFurniture(p.furn);
      saveSoon();
    }
  }
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);
  addEventListener('contextmenu', (ev) => ev.preventDefault());

  function dragTo(p) {
    const w = toWorld(p.cx, p.cy);
    const e = p.e;
    e.x = clamp(w.x + p.dx, 20, W - 20);
    e.y = clamp(w.y + p.dy, e.a.h * 0.6, FLOOR_MAX);
  }

  /* ================= Main loop ================= */
  function tick() {
    for (const p of pointers.values()) {
      if (p.type !== 'ent') continue;
      if (p.cx < 60) { camX -= 12; camTarget = null; }
      else if (p.cx > innerWidth - 60) { camX += 12; camTarget = null; }
    }
    if (camTarget != null) {
      camX += (camTarget - camX) * 0.14;
      if (Math.abs(camTarget - camX) < 0.5) { camX = camTarget; camTarget = null; }
    }
    clampCam();
    for (const p of pointers.values()) if (p.type === 'ent') dragTo(p);
    for (const e of ents) if (e.falling && !e.drag) fall(e);
    for (const e of ents) if (e.attachedTo) follow(e);
    for (const e of ents) place(e);
    applyCam();
    updateUI();
    requestAnimationFrame(tick);
  }

  /* ================= Saving ================= */
  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        v: 1,
        friends2: true,
        market: true,
        stock,
        hooks,
        hats: hatSlots,
        money,
        prices,
        dark: rooms.map((r) => r.dark),
        cam: Math.round(camX),
        ents: ents.map((e) => ({
          id: e.id, k: e.kind, x: Math.round(e.x),
          y: Math.round(e.falling ? e.floorY : e.y),
          a: e.attachedTo, s: e.slot, t: e.tag, o: e.outfit || undefined,
        })),
      }));
    } catch (_) { /* storage blocked: the game still works, it just won't remember */ }
  }
  // Friends in the bath make bubbles now and then.
  setInterval(() => {
    if (document.hidden) return;
    for (const e of ents) if (e.a.char && e.tag === 'bath' && !e.drag && Math.random() < 0.6) bubble(e.x + rand(-50, 50), 440);
  }, 1300);

  let saveTimer = 0;
  function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(save, 400); }
  setInterval(save, 4000);
  addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  addEventListener('pagehide', save);

  function load() {
    let data = null;
    try { data = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (_) { data = null; }
    if (!data || data.v !== 1 || !Array.isArray(data.ents)) return false;
    for (const d of data.ents) {
      if (!ART[d.k]) continue;
      const e = makeEnt(d.k, d.x, d.y, d.id);
      e.tag = d.t || null;
      if (isKid(e) && validGarment(d.o)) { e.outfit = d.o; dressChar(e); }
      if (e.a.char) e.el.classList.toggle('sleep', e.tag === 'bed');
      nextId = Math.max(nextId, d.id + 1);
    }
    for (const d of data.ents) {
      const e = byId(d.id);
      if (e && d.a && byId(d.a)) { e.attachedTo = d.a; e.slot = d.s; }
    }
    if (!data.friends2) addNewFriends();
    if (!data.market) addCashier();
    for (const e of ents) if (e.a.fixed) { e.x = GUS_SPOT.x; e.y = GUS_SPOT.y; e.tag = null; } // back to the till
    if (typeof data.money === 'number') money = clamp(Math.floor(data.money), 0, MONEY_MAX);
    if (data.prices && MARKET_KINDS.every((k) => Number.isInteger(data.prices[k]) && data.prices[k] >= 1 && data.prices[k] <= 99)) {
      for (const k of MARKET_KINDS) prices[k] = data.prices[k];
      renderPrices();
    }
    if (Array.isArray(data.hats) && data.hats.length === HATS_START.length && data.hats.every(validHat)) {
      hatSlots = [...data.hats];
      renderHats();
    }
    if (Array.isArray(data.hooks) && data.hooks.length === HOOKS_START.length && data.hooks.every(validGarment)) {
      hooks = data.hooks.map((g) => ({ type: g.type, color: g.color, pattern: g.pattern }));
      renderHooks();
    }
    if (data.stock) for (const k in STOCK) if (typeof data.stock[k] === 'number') stock[k] = clamp(data.stock[k], 0, STOCK_MAX);
    (data.dark || []).forEach((v, i) => { if (rooms[i]) rooms[i].dark = !!v; });
    if (typeof data.cam === 'number') camX = data.cam;
    return ents.some((e) => e.a.char);
  }

  function setupDefault() {
    const put = (kind, x, y, tag) => { const e = makeEnt(kind, x, y); e.tag = tag || null; if (tag === 'bed') e.el.classList.add('sleep'); return e; };
    put('kid-pip', 430, 615);
    put('kid-juno', 760, 470, 'bed');
    put('cat', 290, 655);
    put('teddy', 690, 230);
    put('book', 790, 230);
    put('ball', 560, 670);
    put('kid-mo', 1560, 625);
    put('apple', 1700, 440);
    put('milk', 1790, 440);
    put('cookie', 1860, 440);
    put('kid-bo', 2560, 620);
    put('duck', 3700, FLOAT_Y, 'bath');
    const hat = put('crown', 0, 0);
    hat.attachedTo = byId(1).id; // Pip starts with a crown
    hat.slot = 'head';
    put('soap', 3245, 360);
    addNewFriends();
    addCashier();
  }

  // Gus works the market till, standing behind the counter.
  const GUS_SPOT = { x: 4915, y: 565 }; // right beside the cash register
  function addCashier() { makeEnt('kid-gus', GUS_SPOT.x, GUS_SPOT.y); }

  // The brothers and princesses joined later, so towns saved before then get them too.
  function addNewFriends() {
    const wear = (who, kind) => { const h = makeEnt(kind, 0, 0); h.attachedTo = who.id; h.slot = 'head'; };
    makeEnt('kid-rafi', 1330, 650);
    makeEnt('kid-teo', 2420, 645);
    wear(makeEnt('kid-lila', 2930, 640), 'tiara');
    wear(makeEnt('kid-nell', 3440, 650), 'flowercrown');
    wear(makeEnt('kid-suri', 950, 655), 'tiara');
  }

  function resetAll() {
    for (const e of [...ents]) e.el.remove();
    ents.length = 0;
    nextId = 1;
    rooms.forEach((r) => (r.dark = false));
    resetStock();
    showAllStock();
    hooks = HOOKS_START.map((g) => ({ ...g }));
    renderHooks();
    hatSlots = [...HATS_START];
    renderHats();
    setWardrobe(false);
    money = 0;
    showMoney();
    rollPrices();
    renderPrices();
    setupDefault();
    applyRooms();
    goRoom(0);
    save();
  }

  /* ================= UI buttons ================= */
  $('#prev').addEventListener('click', () => goRoom(currentRoom() - 1));
  $('#next').addEventListener('click', () => goRoom(currentRoom() + 1));
  document.querySelectorAll('.dot').forEach((d) => d.addEventListener('click', () => goRoom(+d.dataset.room)));
  const muteBtn = $('#mute');
  const showMute = () => { muteBtn.textContent = muted ? '🔇' : '🔊'; };
  muteBtn.addEventListener('click', () => {
    muted = !muted;
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (_) { /* ignore */ }
    showMute();
    if (muted) stopMusic();
    audio();
    sfx.click();
  });
  const musicBtn = $('#music');
  const showMusic = () => {
    musicBtn.classList.toggle('off', !music.on);
    musicBtn.setAttribute('aria-pressed', String(music.on));
  };
  musicBtn.addEventListener('click', () => {
    music.on = !music.on;
    try { localStorage.setItem(MUSIC_KEY, music.on ? '1' : '0'); } catch (_) { /* ignore */ }
    showMusic();
    if (!music.on) stopMusic();
    audio();
  });
  $('#reset').addEventListener('click', () => { if (confirm('Start Pocket Town over? Everything goes back to where it began.')) resetAll(); });

  let installEvt = null;
  addEventListener('beforeinstallprompt', (ev) => { ev.preventDefault(); installEvt = ev; $('#install').hidden = false; });
  $('#install').addEventListener('click', async () => {
    if (!installEvt) return;
    installEvt.prompt();
    try { await installEvt.userChoice; } catch (_) { /* ignore */ }
    installEvt = null;
    $('#install').hidden = true;
  });
  addEventListener('appinstalled', () => { $('#install').hidden = true; });

  /* ================= Intro screen and how-to-play steps ================= */
  const artHTML = (token, big = 1) => {
    const a = ART[token];
    if (a) {
      // characters fill the height; small items are drawn larger so they read clearly
      const h = a.char ? (a.h / 220) * 100 : Math.min(100, (a.h / 220) * 100 * 1.8);
      return `<span class="art" style="height:calc(${(h * big).toFixed(1)}% * var(--k, 1));aspect-ratio:${a.w}/${a.h}">${a.svg}</span>`;
    }
    return /^[➜‹›↺]$/.test(token) ? `<span class="sym">${token}</span>` : `<span class="emo">${token}</span>`;
  };

  const STEPS = [
    { art: ['kid-pip', '👆'], title: 'Pick up a friend',
      text: 'Touch a friend and move your finger to carry them anywhere. Let go to put them down.' },
    { art: ['apple', '➜', 'kid-mo'], title: 'Feed your friends',
      text: 'Drag food onto a friend’s mouth. Munch munch! The cat likes snacks too.' },
    { art: ['👕', '👗', '➜', 'kid-pip'], title: 'Try on clothes',
      text: 'Tap the wardrobe to open it. Bring a friend close, then tap clothes on a hanger or a hat on the shelf to swap!' },
    { art: ['crown', 'teddy', '➜', 'kid-juno'], title: 'Dress up and share',
      text: 'Drop a hat, crown or bow on a friend’s head. Drop a toy on their hand to give it to them.' },
    { art: ['kid-bo', '💤'], title: 'Bedtime',
      text: 'Put a friend on the bed and they fall asleep. Pick them up to wake them.' },
    { art: ['👆', 'partyhat', 'cheese', 'ball', 'cake'], title: 'Tap to find surprises',
      text: 'Tap the wardrobe, toy box, fridge, oven and bathroom sink to make new things pop out. In the garden, tap the apple tree and the flower bush.' },
    { art: ['kid-juno', '➜', '🛁', 'duck'], title: 'Bath time',
      text: 'Put a friend in the bath. Tap the tub for bubbles, then tap the bubbles to pop them!' },
    { art: ['🏫', '➜', '💵'], title: 'Earn money at school',
      text: 'Visit the school to learn the ABCs and the Amharic letters. You earn $1 for every second you stay there!' },
    { art: ['milk', '🛒', '➜', 'kid-gus'], title: 'Go shopping',
      text: 'The fridge, oven and sink can run out. A red 🛒 means empty! At the market, tap the shelves, then drop things on the scanner to pay and fill up at home. The board shows the prices.' },
    { art: ['💡', '☀️', '🌙'], title: 'Day and night',
      text: 'Tap a lamp to turn the lights off and on. Tap the sun in the garden to make it night.' },
    { art: ['‹', '🛏️', '🍳', '🌳', '🛁', '🛒', '🏫', '›'], title: 'Visit every room',
      text: 'Swipe the background, or tap the arrows and room buttons, to visit the bedroom, kitchen, garden, bathroom, market and school.' },
    { art: ['🎵', '🔊', '↺'], title: 'Handy buttons',
      text: '🎵 turns the music on or off. 🔊 turns all sounds on or off. ↺ starts the town over. Your town saves itself, so come back anytime!' },
  ];

  const intro = $('#intro'), howto = $('#howto');
  let started = false, step = 0, lastFocus = null;

  // Shrinks a row of pictures (via the --k CSS variable) until it fits its box.
  function fitRow(row) {
    if (!row || !row.offsetParent) return;
    row.style.setProperty('--k', '1');
    const cs = getComputedStyle(row);
    const kids = [...row.children];
    const used = kids.reduce((w, k) => w + k.offsetWidth, 0) + (parseFloat(cs.columnGap) || 0) * Math.max(0, kids.length - 1);
    const avail = row.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (used > avail && used > 0) row.style.setProperty('--k', (avail / used * 0.96).toFixed(3));
  }
  const fitRows = () => { fitRow($('#introFriends')); fitRow($('#stepArt')); };
  addEventListener('resize', fitRows);

  $('#introFriends').innerHTML = ['kid-lila', 'kid-juno', 'kid-mo', 'kid-pip', 'cat', 'kid-bo', 'kid-nell'].map((k) => artHTML(k)).join('');
  requestAnimationFrame(fitRows);

  const dots = $('#stepDots');
  dots.innerHTML = STEPS.map((_, i) => `<button aria-label="Step ${i + 1}"></button>`).join('');
  dots.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => showStep(i)));

  function showStep(i) {
    step = clamp(i, 0, STEPS.length - 1);
    const s = STEPS[step];
    $('#stepArt').innerHTML = s.art.map((t) => artHTML(t)).join('');
    requestAnimationFrame(() => fitRow($('#stepArt')));
    $('#stepCount').textContent = `Step ${step + 1} of ${STEPS.length}`;
    $('#stepTitle').textContent = s.title;
    $('#stepText').textContent = s.text;
    $('#stepPrev').disabled = step === 0;
    $('#stepNext').textContent = step === STEPS.length - 1 ? 'Let’s play!' : 'Next';
    dots.querySelectorAll('button').forEach((b, j) => {
      b.classList.toggle('active', j === step);
      if (j === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }

  function openHowTo() {
    lastFocus = document.activeElement;
    showStep(0);
    howto.hidden = false;
    $('#stepNext').focus();
    sfx.click();
  }
  function closeHowTo() {
    howto.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function startGame() {
    if (started) return;
    started = true;
    audio(); // this tap unlocks sound on iPhone, so the music starts with the game
    sfx.spawn();
    intro.classList.add('leaving');
    setTimeout(() => { intro.hidden = true; }, 520);
    showRotateTip();
  }

  $('#playBtn').addEventListener('click', startGame);
  $('#howBtn').addEventListener('click', openHowTo);
  $('#help').addEventListener('click', openHowTo);
  $('#howClose').addEventListener('click', closeHowTo);
  $('#stepPrev').addEventListener('click', () => { showStep(step - 1); sfx.click(); });
  $('#stepNext').addEventListener('click', () => {
    if (step < STEPS.length - 1) { showStep(step + 1); sfx.click(); return; }
    closeHowTo();
    startGame();
  });
  howto.addEventListener('click', (ev) => { if (ev.target === howto) closeHowTo(); }); // tap outside the card
  addEventListener('keydown', (ev) => {
    if (!howto.hidden) {
      if (ev.key === 'Escape') closeHowTo();
      else if (ev.key === 'ArrowRight') showStep(step + 1);
      else if (ev.key === 'ArrowLeft') showStep(step - 1);
    } else if (!started && (ev.key === 'Enter' || ev.key === ' ') && document.activeElement === document.body) {
      startGame();
    }
  });

  /* ================= Start ================= */
  buildWorld();
  if (!load()) { for (const e of [...ents]) e.el.remove(); ents.length = 0; nextId = 1; setupDefault(); }
  for (const e of ents) if (e.attachedTo) follow(e);
  applyRooms();
  showAllStock();
  showMoney();
  showLocks();
  document.querySelectorAll('.room-lock').forEach((b) => {
    b.addEventListener('pointerdown', (e) => e.stopPropagation());
    b.addEventListener('click', () => askToOpen(locks.upTo + 1));
  });
  $('#lockClose').addEventListener('click', closeLock);
  window.__town = { locks, askToOpen, currentRoom }; // for tests
  // Being in the school earns $1 every second (only while playing and the school is on screen).
  setInterval(() => {
    if (!started || document.hidden || !howto.hidden || currentRoom() !== 5 || money >= MONEY_MAX) return;
    money++;
    showMoney();
    bump($('#money'), 'grow', 400);
    fx(5500 + rand(-380, 380), rand(400, 470), '+$1', '#3fbf8f');
    tone(1600, 0.06, 'sine', 0.04);
  }, 1000);
  showMute();
  showMusic();
  resize();
  addEventListener('resize', resize);
  requestAnimationFrame(tick);

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    addEventListener('load', () => navigator.serviceWorker.register('../../sw.js', { scope: '../../' }).catch(() => {}));
    // When an update takes over, reload once so the new version runs straight away.
    let hadController = !!navigator.serviceWorker.controller, reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !reloading) { reloading = true; save(); location.reload(); }
      hadController = true;
    });
  }
})();
