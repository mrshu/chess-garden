// Friendly character chess pieces, drawn as inline SVG.
// Silhouettes stay close to a standard set so the pieces read as real chess;
// faces and little props make them storybook characters.

const PAL = {
  w: {
    body: "#fff5dc", shade: "#f3dca6", line: "#7a4a21",
    accent: "#f0a35e", cheek: "#ffb4a2", eye: "#4a3220",
  },
  b: {
    body: "#9b8fe8", shade: "#7c6ed4", line: "#3d356e",
    accent: "#ffd166", cheek: "#ff9fb2", eye: "#2b2450",
  },
};

function face(c, cx, cy, s = 1) {
  const dx = 7 * s, r = 2.6 * s, cheekY = cy + 6 * s;
  return `
    <circle cx="${cx - dx}" cy="${cy}" r="${r}" fill="${c.eye}"/>
    <circle cx="${cx + dx}" cy="${cy}" r="${r}" fill="${c.eye}"/>
    <circle cx="${cx - dx + 1}" cy="${cy - 1}" r="${r * 0.35}" fill="#fff"/>
    <circle cx="${cx + dx + 1}" cy="${cy - 1}" r="${r * 0.35}" fill="#fff"/>
    <path d="M${cx - 4.5 * s},${cy + 5 * s} Q${cx},${cy + 9 * s} ${cx + 4.5 * s},${cy + 5 * s}"
      fill="none" stroke="${c.eye}" stroke-width="${2 * s}" stroke-linecap="round"/>
    <circle cx="${cx - 12 * s}" cy="${cheekY}" r="${3 * s}" fill="${c.cheek}" opacity="0.65"/>
    <circle cx="${cx + 12 * s}" cy="${cheekY}" r="${3 * s}" fill="${c.cheek}" opacity="0.65"/>`;
}

const base = (c) =>
  `<ellipse cx="50" cy="88" rx="25" ry="7.5" fill="${c.shade}" stroke="${c.line}" stroke-width="3.5"/>`;

const DRAW = {
  p: (c) => `
    ${base(c)}
    <path d="M33,88 Q35,63 50,58 Q65,63 67,88 Z" fill="${c.body}" stroke="${c.line}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="50" cy="41" r="19" fill="${c.body}" stroke="${c.line}" stroke-width="3.5"/>
    <path d="M50,23 Q49,15 45,11" fill="none" stroke="#4e8c4a" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M45,11 Q37,12 36,5 Q44,3 45,11 Z" fill="#7fb069" stroke="#4e8c4a" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M46,12 Q54,13 55,6 Q47,4 46,12 Z" fill="#a1c98a" stroke="#4e8c4a" stroke-width="2.5" stroke-linejoin="round"/>
    ${face(c, 50, 41)}`,

  n: (c) => `
    ${base(c)}
    <path d="M35,88 Q31,68 34,52 Q37,34 52,26 L50,13 Q50,9 54,12 L62,22 Q76,27 79,44 Q81,55 73,57 L64,53 Q59,51 60,58 Q62,74 67,88 Z"
      fill="${c.body}" stroke="${c.line}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M52,26 Q40,34 37,49 Q36,58 38,70 Q34,56 36,45 Q39,31 52,26 Z" fill="${c.shade}"/>
    <path d="M53,25 Q46,17 50,12 L52,14 Q51,19 56,24 Z" fill="${c.accent}" stroke="${c.line}" stroke-width="2"/>
    <circle cx="60" cy="38" r="3" fill="${c.eye}"/>
    <circle cx="61" cy="37" r="1" fill="#fff"/>
    <circle cx="73" cy="49" r="1.8" fill="${c.line}"/>
    <path d="M67,52 Q70,55 74,53" fill="none" stroke="${c.eye}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="57" cy="46" r="3" fill="${c.cheek}" opacity="0.65"/>
    <path d="M52,27 Q44,40 42,56 M58,29 Q50,42 48,58" fill="none" stroke="${c.line}" stroke-width="2" opacity="0.35" stroke-linecap="round"/>`,

  b: (c) => `
    ${base(c)}
    <path d="M34,88 Q36,62 46,53 L54,53 Q64,62 66,88 Z" fill="${c.body}" stroke="${c.line}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="50" cy="46" r="15" fill="${c.body}" stroke="${c.line}" stroke-width="3.5"/>
    <path d="M50,6 L36,38 Q50,45 64,38 Z" fill="${c.accent}" stroke="${c.line}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="50" cy="6" r="4.5" fill="${c.body}" stroke="${c.line}" stroke-width="3"/>
    <path d="M44,24 L52,16" stroke="${c.body}" stroke-width="3" stroke-linecap="round"/>
    <path d="M38,37 Q50,43 62,37" fill="none" stroke="${c.line}" stroke-width="2.5"/>
    ${face(c, 50, 49, 0.9)}`,

  r: (c) => `
    ${base(c)}
    <path d="M34,30 L34,84 Q34,88 38,88 L62,88 Q66,88 66,84 L66,30 Z" fill="${c.body}" stroke="${c.line}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M31,30 L31,16 Q31,13 34,13 L39,13 Q42,13 42,16 L42,21 L46,21 L46,16 Q46,13 49,13 L51,13 Q54,13 54,16 L54,21 L58,21 L58,16 Q58,13 61,13 L66,13 Q69,13 69,16 L69,30 Z"
      fill="${c.accent}" stroke="${c.line}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M34,36 L66,36" stroke="${c.line}" stroke-width="2" opacity="0.35"/>
    <path d="M40,74 Q40,66 50,66 Q60,66 60,74 L60,88 L40,88 Z" fill="${c.shade}" stroke="${c.line}" stroke-width="2.5"/>
    ${face(c, 50, 50, 0.95)}
    <path d="M38,60 Q36,54 40,52 M62,60 Q64,54 60,52" fill="none" stroke="#4e8c4a" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>`,

  q: (c) => `
    ${base(c)}
    <path d="M31,88 Q34,58 44,49 L56,49 Q66,58 69,88 Z" fill="${c.body}" stroke="${c.line}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="50" cy="35" r="16.5" fill="${c.body}" stroke="${c.line}" stroke-width="3.5"/>
    <path d="M35,24 L37,10 L45,19 L50,6 L55,19 L63,10 L65,24 Q50,30 35,24 Z"
      fill="${c.accent}" stroke="${c.line}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="37" cy="9" r="2.8" fill="${c.cheek}" stroke="${c.line}" stroke-width="1.5"/>
    <circle cx="50" cy="5" r="2.8" fill="${c.cheek}" stroke="${c.line}" stroke-width="1.5"/>
    <circle cx="63" cy="9" r="2.8" fill="${c.cheek}" stroke="${c.line}" stroke-width="1.5"/>
    ${face(c, 50, 38, 0.95)}
    <circle cx="50" cy="55" r="3" fill="${c.accent}" stroke="${c.line}" stroke-width="1.5"/>`,

  k: (c) => `
    ${base(c)}
    <path d="M30,88 Q33,58 43,48 L57,48 Q67,58 70,88 Z" fill="${c.body}" stroke="${c.line}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="50" cy="36" r="17" fill="${c.body}" stroke="${c.line}" stroke-width="3.5"/>
    <path d="M36,26 L36,13 L44,19 L50,11 L56,19 L64,13 L64,26 Q50,32 36,26 Z"
      fill="${c.accent}" stroke="${c.line}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M50,10 L50,2 M46.5,5.5 L53.5,5.5" stroke="${c.line}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="40" cy="20" r="1.8" fill="${c.body}"/>
    <circle cx="50" cy="18" r="1.8" fill="${c.body}"/>
    <circle cx="60" cy="20" r="1.8" fill="${c.body}"/>
    ${face(c, 50, 39, 0.95)}
    <path d="M44,56 L56,56" stroke="${c.accent}" stroke-width="3.5" stroke-linecap="round"/>`,
};

const cache = new Map();

/** Full <svg> markup for a piece, e.g. pieceSVG("n", "w"). */
export function pieceSVG(type, color) {
  const key = type + color;
  if (!cache.has(key)) {
    cache.set(
      key,
      `<svg viewBox="0 0 100 100" aria-hidden="true">${DRAW[type](PAL[color])}</svg>`
    );
  }
  return cache.get(key);
}
