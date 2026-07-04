// The garden home screen: a drawn SVG storybook landscape where every solved
// puzzle adds a sticker. Items pop in with a bounce; the newest one sparkles.

import { LEVELS } from "./levels.js";

// One entry per reward id: emoji sticker, position in the 390×800 scene, size.
// Laid out by region: sky, castle knoll (upper right), meadow (middle),
// forest strip (right), pond (lower left), island beach (bottom right).
export const GARDEN_ITEMS = {
  // World 1 — meadow
  flower:      { e: "🌼", x: 96,  y: 520, s: 30 },
  tulips:      { e: "🌷", x: 214, y: 478, s: 30 },
  butterfly:   { e: "🦋", x: 158, y: 372, s: 27, float: true },
  mushroom:    { e: "🍄", x: 298, y: 516, s: 27 },
  pond:        { e: "🪷", x: 76,  y: 628, s: 26 },
  bee:         { e: "🐝", x: 250, y: 352, s: 22, float: true },
  daisy:       { e: "🌸", x: 132, y: 560, s: 26 },
  clover:      { e: "🍀", x: 232, y: 596, s: 22 },
  hedgehog:    { e: "🦔", x: 66,  y: 576, s: 24 },
  // World 2 — castle knoll & meadow
  lantern:     { e: "🏮", x: 238, y: 258, s: 22 },
  fountain:    { e: "⛲", x: 170, y: 452, s: 36 },
  owl:         { e: "🦉", x: 338, y: 306, s: 26 },
  duck:        { e: "🦆", x: 46,  y: 646, s: 26 },
  frog:        { e: "🐸", x: 118, y: 682, s: 24 },
  swan:        { e: "🦢", x: 132, y: 648, s: 28 },
  banner:      { e: "🚩", x: 312, y: 172, s: 24 },
  cat:         { e: "🐈", x: 262, y: 552, s: 26 },
  squirrel:    { e: "🐿️", x: 206, y: 306, s: 24 },
  dove:        { e: "🕊️", x: 250, y: 200, s: 24, float: true },
  // World 3 — forest strip
  fern:        { e: "🌿", x: 354, y: 448, s: 26 },
  berries:     { e: "🍓", x: 326, y: 560, s: 24 },
  fox:         { e: "🦊", x: 358, y: 398, s: 28 },
  fireflies:   { e: "✨", x: 332, y: 356, s: 22, float: true },
  snail:       { e: "🐌", x: 168, y: 596, s: 22 },
  deer:        { e: "🦌", x: 312, y: 424, s: 28 },
  raccoon:     { e: "🦝", x: 352, y: 508, s: 26 },
  robin:       { e: "🐦", x: 300, y: 372, s: 22 },
  caterpillar: { e: "🐛", x: 342, y: 592, s: 20 },
  willow:      { e: "🌳", x: 46,  y: 396, s: 46 },
  // World 4 — pin pond
  goldfish:    { e: "🐠", x: 66,  y: 674, s: 22 },
  reeds:       { e: "🌾", x: 22,  y: 608, s: 26 },
  puffer:      { e: "🐡", x: 118, y: 616, s: 22 },
  flamingo:    { e: "🦩", x: 152, y: 700, s: 30 },
  pebbles:     { e: "🪨", x: 90,  y: 712, s: 20 },
  bubbles:     { e: "🫧", x: 96,  y: 594, s: 20, float: true },
  minnow:      { e: "🐟", x: 104, y: 650, s: 20 },
  otter:       { e: "🦦", x: 172, y: 668, s: 26 },
  // World 5 — island beach
  shell:       { e: "🐚", x: 252, y: 716, s: 22 },
  palm:        { e: "🌴", x: 330, y: 662, s: 44 },
  crab:        { e: "🦀", x: 300, y: 748, s: 24 },
  boat:        { e: "⛵", x: 210, y: 770, s: 30, float: true },
  dolphin:     { e: "🐬", x: 286, y: 786, s: 26, float: true },
  turtle:      { e: "🐢", x: 358, y: 722, s: 24 },
  parrot:      { e: "🦜", x: 360, y: 652, s: 24 },
  pineapple:   { e: "🍍", x: 232, y: 742, s: 24 },
  // World 6 — sky & finale
  roses:       { e: "🌹", x: 56,  y: 508, s: 26 },
  bunny:       { e: "🐇", x: 116, y: 452, s: 26 },
  rainbow:     { e: "🌈", x: 90,  y: 130, s: 60, float: true },
  startree:    { e: "🌟", x: 44,  y: 314, s: 30, float: true },
  unicorn:     { e: "🦄", x: 118, y: 402, s: 30 },
  peacock:     { e: "🦚", x: 208, y: 428, s: 28 },
  castle:      { e: "🏰", x: 284, y: 226, s: 66 },
  shootingstar:{ e: "🌠", x: 152, y: 140, s: 28, float: true },
  fireworks:   { e: "🎆", x: 46,  y: 70,  s: 30, float: true },
  crown:       { e: "👑", x: 195, y: 82,  s: 36, float: true },
};

export const rewardEmoji = (id) => GARDEN_ITEMS[id]?.e ?? "🌼";
export const rewardForLevel = (lvl) => lvl.reward;

const SCENE = `
  <defs>
    <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffedd2"/>
      <stop offset="0.55" stop-color="#ffe3e0"/>
      <stop offset="1" stop-color="#d9efd0"/>
    </linearGradient>
    <linearGradient id="gHillA" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#b7d9a0"/><stop offset="1" stop-color="#93c284"/>
    </linearGradient>
    <linearGradient id="gHillB" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#a5cf90"/><stop offset="1" stop-color="#7fb069"/>
    </linearGradient>
    <linearGradient id="gPond" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#bfe6f2"/><stop offset="1" stop-color="#8fd0e8"/>
    </linearGradient>
    <radialGradient id="gSun" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffe9a3"/><stop offset="0.7" stop-color="#ffd166"/>
      <stop offset="1" stop-color="#ffd166" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="390" height="800" fill="url(#gSky)"/>
  <circle cx="326" cy="92" r="52" fill="url(#gSun)"/>
  <circle cx="326" cy="92" r="26" fill="#ffdd85"/>
  <g fill="#fffdf7" opacity="0.9">
    <ellipse cx="90" cy="76" rx="36" ry="14"/><ellipse cx="120" cy="66" rx="25" ry="11"/>
    <ellipse cx="222" cy="128" rx="28" ry="11" opacity="0.7"/>
    <ellipse cx="60" cy="196" rx="24" ry="9" opacity="0.55"/>
  </g>
  <!-- castle knoll -->
  <path d="M120,320 Q240,196 390,252 L390,440 L100,440 Z" fill="url(#gHillA)"/>
  <!-- far meadow -->
  <path d="M0,380 Q120,306 260,364 Q340,396 390,382 L390,600 L0,600 Z" fill="url(#gHillB)"/>
  <!-- near meadow -->
  <path d="M0,520 Q140,468 300,532 Q360,552 390,544 L390,800 L0,800 Z" fill="#8fbb75"/>
  <!-- pond -->
  <ellipse cx="100" cy="644" rx="92" ry="46" fill="url(#gPond)"/>
  <ellipse cx="100" cy="644" rx="92" ry="46" fill="none" stroke="#fffdf7" stroke-width="3" opacity="0.5"/>
  <!-- beach + little sea -->
  <path d="M180,800 Q214,672 320,650 Q374,640 390,646 L390,800 Z" fill="#f4dfa8"/>
  <path d="M198,800 Q262,742 390,752 L390,800 Z" fill="url(#gPond)"/>
  <!-- path -->
  <path d="M195,800 Q160,690 214,608 Q262,536 236,452 Q222,398 268,330"
    fill="none" stroke="#e9d3a8" stroke-width="24" stroke-linecap="round" opacity="0.85"/>
  <path d="M195,800 Q160,690 214,608 Q262,536 236,452 Q222,398 268,330"
    fill="none" stroke="#f7ecd2" stroke-width="12" stroke-linecap="round" stroke-dasharray="1 22" opacity="0.9"/>
  <!-- little grass tufts -->
  <g stroke="#6da05b" stroke-width="2.5" stroke-linecap="round" opacity="0.8">
    <path d="M40,560 q2,-10 0,-14 M46,560 q4,-8 8,-11 M34,560 q-4,-8 -8,-10"/>
    <path d="M304,592 q2,-10 0,-14 M310,592 q4,-8 8,-11"/>
    <path d="M150,498 q2,-9 0,-12 M156,498 q4,-7 7,-9"/>
    <path d="M88,724 q2,-9 0,-12 M94,724 q4,-7 7,-9"/>
    <path d="M330,486 q2,-9 0,-12 M336,486 q4,-7 7,-9"/>
  </g>`;

/** Render the garden scene into `svgEl` given the set of earned reward ids. */
export function renderGarden(svgEl, earnedIds, newestId = null) {
  let items = "";
  for (const [id, it] of Object.entries(GARDEN_ITEMS)) {
    if (!earnedIds.has(id)) continue;
    const cls = ["g-item", it.float ? "g-float" : "", id === newestId ? "g-new" : ""]
      .filter(Boolean).join(" ");
    items += `<text class="${cls}" x="${it.x}" y="${it.y}" font-size="${it.s}"
      text-anchor="middle">${it.e}</text>`;
    if (id === newestId) {
      items += `<circle class="g-burst" cx="${it.x}" cy="${it.y - it.s / 3}" r="6"
        fill="none" stroke="#ffd166" stroke-width="3"/>`;
    }
  }
  // Empty little "seed" spots hint that more things will grow.
  let seeds = "";
  for (const [id, it] of Object.entries(GARDEN_ITEMS)) {
    if (earnedIds.has(id)) continue;
    seeds += `<circle cx="${it.x}" cy="${it.y - 4}" r="3.4" fill="#fffdf7" opacity="0.35"/>`;
  }
  svgEl.setAttribute("viewBox", "0 0 390 800");
  svgEl.innerHTML = SCENE + seeds + items;
}

/** Reward ids earned so far, in solve order. */
export function earnedRewards(solvedIds) {
  const out = [];
  for (const id of solvedIds) {
    const lvl = LEVELS.find((l) => l.id === id);
    if (lvl) out.push(lvl.reward);
  }
  return out;
}
