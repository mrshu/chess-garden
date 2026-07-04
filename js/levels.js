// Chess Garden — level data.
// Every level is a real chess position, white ("cream side") to move.
// `solution` is the intended line in from-to (UCI-ish) form; player moves sit at
// even indices, scripted black replies at odd indices.
//
// Acceptance: intermediate player moves must match the solution exactly
// (promotion piece is free unless `strictPromo`); the FINAL player move is
// governed by `accept`:
//   undefined / "exact"  → must match the solution move
//   "any"                → any legal move (escape-check levels)
//   "mate"               → any move that delivers checkmate
//   [ "e2e4", ... ]      → any of the listed from-to moves
//
// Other fields:
//   target      — goal square (star for move/castle levels, prey for catch)
//   preyAt      — square of the piece being caught when it differs from the
//                 landing square (en passant)
//   decoys      — extra "bait" squares that look catchable but are guarded
//   forkTargets — two squares that glow after a fork
//   pinTargets  — the [front, back] squares of a pin or skewer line
//   strictPromo — the promotion piece in the solution is required (e8=N!)

export const WORLDS = [
  { id: 1, name: "Piece Garden", icon: "🌱", color: "#7fb069" },
  { id: 2, name: "Check Castle", icon: "🏰", color: "#e8a4b8" },
  { id: 3, name: "Fork Forest",  icon: "🍄", color: "#5e9c76" },
  { id: 4, name: "Pin Pond",     icon: "🪷", color: "#6db3c9" },
  { id: 5, name: "Pawn Island",  icon: "🏝️", color: "#f2c14e" },
  { id: 6, name: "Mate Meadow",  icon: "👑", color: "#b088f9" },
];

export const LEVELS = [
  // ── World 1 · Piece Garden — how pieces move, then piece journeys ──────
  {
    id: "1-01", world: 1, type: "move", label: "Move!", icon: "star",
    fen: "k7/8/8/8/8/8/4P3/7K w - - 0 1",
    target: "e4", solution: ["e2e4"], reward: "flower",
  },
  {
    id: "1-02", world: 1, type: "move", label: "Hop!", icon: "star",
    fen: "k7/8/8/8/8/2N5/8/7K w - - 0 1",
    target: "d5", solution: ["c3d5"], reward: "tulips",
  },
  {
    id: "1-03", world: 1, type: "move", label: "Slide!", icon: "star",
    fen: "k7/8/8/8/8/8/8/2B4K w - - 0 1",
    target: "g5", solution: ["c1g5"], reward: "butterfly",
  },
  {
    id: "1-04", world: 1, type: "move", label: "Zoom!", icon: "star",
    fen: "k7/8/8/8/8/8/8/3R3K w - - 0 1",
    target: "d6", solution: ["d1d6"], reward: "mushroom",
  },
  {
    id: "1-05", world: 1, type: "move", label: "Fly!", icon: "star",
    fen: "k7/8/8/8/8/8/8/3Q3K w - - 0 1",
    target: "h5", solution: ["d1h5"], reward: "pond",
  },
  {
    id: "1-06", world: 1, type: "move", label: "Step!", icon: "star",
    fen: "k7/p7/8/8/8/8/8/4K3 w - - 0 1",
    target: "e2", solution: ["e1e2"], reward: "bee",
  },
  {
    // Knight maze: two hops to reach the star.
    id: "1-07", world: 1, type: "move", label: "Hop hop!", icon: "star",
    fen: "k7/8/8/8/8/8/8/6NK w - - 0 1",
    target: "g5", solution: ["g1f3", "a8b8", "f3g5"], reward: "daisy",
  },
  {
    // Knight maze: three hops.
    id: "1-08", world: 1, type: "move", label: "Hop hop!", icon: "star",
    fen: "k7/8/8/8/8/8/8/1N4K1 w - - 0 1",
    target: "f6",
    solution: ["b1c3", "a8b8", "c3d5", "b8a8", "d5f6"], reward: "clover",
  },
  {
    // Bishop journey: re-route across two diagonals.
    id: "1-09", world: 1, type: "move", label: "Slide!", icon: "star",
    fen: "k7/8/8/8/8/8/8/2B3K1 w - - 0 1",
    target: "f8", solution: ["c1a3", "a8b8", "a3f8"], reward: "hedgehog",
  },

  // ── World 2 · Check Castle — safe captures, escaping check, castling ───
  {
    id: "2-01", world: 2, type: "catch", label: "Catch!", icon: "net",
    fen: "k7/8/3p4/8/8/8/8/3R3K w - - 0 1",
    target: "d6", solution: ["d1d6"], reward: "lantern",
  },
  {
    id: "2-02", world: 2, type: "catch", label: "Catch!", icon: "net",
    fen: "k7/8/8/4p3/8/5N2/8/7K w - - 0 1",
    target: "e5", solution: ["f3e5"], reward: "fountain",
  },
  {
    id: "2-03", world: 2, type: "catch", label: "Catch!", icon: "net",
    fen: "k7/7r/8/8/8/8/2B5/6K1 w - - 0 1",
    target: "h7", solution: ["c2h7"], reward: "owl",
  },
  {
    // Two rooks to grab — but one is guarded by the bishop. Pick the safe one.
    id: "2-04", world: 2, type: "catch", label: "Careful!", icon: "net",
    fen: "k1b5/3r4/8/7r/8/8/8/3Q2K1 w - - 0 1",
    target: "h5", decoys: ["d7"], solution: ["d1h5"], reward: "duck",
  },
  {
    // En passant: the sneaky pawn catch.
    id: "2-05", world: 2, type: "catch", label: "Sneak!", icon: "net",
    fen: "k7/8/8/3pP3/8/8/8/6K1 w - d6 0 1",
    target: "d6", preyAt: "d5", solution: ["e5d6"], reward: "frog",
  },
  {
    id: "2-06", world: 2, type: "save", label: "Run!", icon: "shield",
    fen: "k3r3/8/8/8/4K3/8/8/8 w - - 0 1",
    solution: ["e4d4"], accept: "any", reward: "swan",
  },
  {
    id: "2-07", world: 2, type: "save", label: "Catch!", icon: "shield",
    fen: "k7/8/8/8/8/8/4q3/4K3 w - - 0 1",
    solution: ["e1e2"], accept: "any", reward: "banner",
  },
  {
    id: "2-08", world: 2, type: "save", label: "Block!", icon: "shield",
    fen: "k3r3/8/8/8/3R4/8/8/4K3 w - - 0 1",
    solution: ["d4e4"], accept: "any", reward: "cat",
  },
  {
    // Almost every square is watched — exactly one escape exists.
    id: "2-09", world: 2, type: "save", label: "Run!", icon: "shield",
    fen: "k7/8/4b3/8/4K2r/1r6/8/8 w - - 0 1",
    solution: ["e4e5"], accept: "any", reward: "squirrel",
  },
  {
    // Castling: the king's special hide-away move.
    id: "2-10", world: 2, type: "castle", label: "Castle!", icon: "shield",
    fen: "k7/8/8/8/8/8/5PPP/4K2R w K - 0 1",
    target: "g1", solution: ["e1g1"], reward: "dove",
  },

  // ── World 3 · Fork Forest — one move, two threats ──────────────────────
  {
    id: "3-01", world: 3, type: "fork", label: "Fork!", icon: "fork",
    fen: "k7/8/3n1n2/8/4P3/8/8/6K1 w - - 0 1",
    solution: ["e4e5"], forkTargets: ["d6", "f6"], reward: "fern",
  },
  {
    id: "3-02", world: 3, type: "fork", label: "Fork!", icon: "fork",
    fen: "7k/4r3/1r6/8/8/2N5/8/6K1 w - - 0 1",
    solution: ["c3d5"], forkTargets: ["b6", "e7"], reward: "berries",
  },
  {
    id: "3-03", world: 3, type: "fork", label: "Fork!", icon: "fork",
    fen: "r5k1/8/8/8/8/8/8/3Q2K1 w - - 0 1",
    solution: ["d1d5"], forkTargets: ["g8", "a8"], reward: "fox",
  },
  {
    id: "3-04", world: 3, type: "fork", label: "Fork!", icon: "fork",
    fen: "k7/1r6/6r1/8/8/8/2B5/7K w - - 0 1",
    solution: ["c2e4"], forkTargets: ["b7", "g6"], reward: "fireflies",
  },
  {
    id: "3-05", world: 3, type: "fork", label: "Fork!", icon: "fork",
    fen: "k2n4/8/8/7n/8/8/8/3R2K1 w - - 0 1",
    solution: ["d1d5"], forkTargets: ["d8", "h5"], reward: "snail",
  },
  {
    // Fork the QUEEN, not the little pieces — the bishop guards c7.
    id: "3-06", world: 3, type: "fork", label: "Fork!", icon: "fork",
    fen: "2qbk3/8/8/1N6/8/8/8/6K1 w - - 0 1",
    solution: ["b5d6"], forkTargets: ["e8", "c8"], reward: "deer",
  },
  {
    // A humble pawn forks king and rook (and is protected by its friend).
    id: "3-07", world: 3, type: "fork", label: "Fork!", icon: "fork",
    fen: "8/8/1k1r4/8/1PP5/8/8/6K1 w - - 0 1",
    solution: ["c4c5"], forkTargets: ["b6", "d6"], reward: "raccoon",
  },
  {
    // Bishop check that also eyes the rook.
    id: "3-08", world: 3, type: "fork", label: "Fork!", icon: "fork",
    fen: "4k3/pp6/8/7r/8/8/PPB5/6K1 w - - 0 1",
    solution: ["c2g6"], forkTargets: ["e8", "h5"], reward: "robin",
  },
  {
    // Fork with check, then go collect the knight.
    id: "3-09", world: 3, type: "fork", label: "Fork!", icon: "fork",
    fen: "6k1/6pp/8/1n6/8/8/8/3Q2K1 w - - 0 1",
    solution: ["d1d5", "g8f8", "d5b5"],
    forkTargets: ["g8", "b5"], reward: "caterpillar",
  },
  {
    // Royal fork finale: check, chase, capture.
    id: "3-10", world: 3, type: "fork", label: "Fork!", icon: "fork",
    fen: "r3k3/8/8/1N6/8/8/8/6K1 w - - 0 1",
    solution: ["b5c7", "e8d7", "c7a8"],
    forkTargets: ["e8", "a8"], reward: "willow",
  },

  // ── World 4 · Pin Pond — pins and skewers ──────────────────────────────
  {
    // Pin the knight to the king: it's frozen!
    id: "4-01", world: 4, type: "pin", label: "Pin!", icon: "pin",
    fen: "3k4/8/8/3n4/8/8/8/R5K1 w - - 0 1",
    solution: ["a1d1"], pinTargets: ["d5", "d8"], reward: "goldfish",
  },
  {
    // Bishop pin along the sleepy diagonal.
    id: "4-02", world: 4, type: "pin", label: "Pin!", icon: "pin",
    fen: "4k3/3r4/8/8/8/8/8/5B1K w - - 0 1",
    solution: ["f1b5"], pinTargets: ["d7", "e8"], reward: "reeds",
  },
  {
    // Pin along the whole back row.
    id: "4-03", world: 4, type: "pin", label: "Pin!", icon: "pin",
    fen: "k2n4/pp6/8/8/8/8/8/6KR w - - 0 1",
    solution: ["h1h8"], pinTargets: ["d8", "a8"], reward: "puffer",
  },
  {
    // Pin it… then eat it. The knight can't run away.
    id: "4-04", world: 4, type: "pin", label: "Pin!", icon: "pin",
    fen: "4k3/7p/8/4n3/8/8/8/1R4K1 w - - 0 1",
    solution: ["b1e1", "h7h6", "e1e5"],
    pinTargets: ["e5", "e8"], reward: "flamingo",
  },
  {
    // Pin the QUEEN — she can't leave the row, and the bishop guards you.
    id: "4-05", world: 4, type: "pin", label: "Pin!", icon: "pin",
    fen: "3k4/7p/3q4/8/8/8/2B5/4R1K1 w - - 0 1",
    solution: ["e1d1", "h7h6", "d1d6"],
    pinTargets: ["d6", "d8"], reward: "pebbles",
  },
  {
    // Skewer: check the king, and the rook behind him is yours.
    id: "4-06", world: 4, type: "pin", label: "Skewer!", icon: "pin",
    fen: "8/1r6/8/3k4/8/8/8/5B1K w - - 0 1",
    solution: ["f1g2", "d5c5", "g2b7"],
    pinTargets: ["d5", "b7"], reward: "bubbles",
  },
  {
    // Rook skewer: king first, queen behind.
    id: "4-07", world: 4, type: "pin", label: "Skewer!", icon: "pin",
    fen: "8/8/8/1q2k3/8/8/6R1/6K1 w - - 0 1",
    solution: ["g2g5", "e5e6", "g5b5"],
    pinTargets: ["e5", "b5"], reward: "minnow",
  },
  {
    // The knight is pinned — so it can't defend itself. Take it!
    id: "4-08", world: 4, type: "catch", label: "Catch!", icon: "net",
    fen: "4k3/3n1pp1/8/1B6/8/8/8/3R2K1 w - - 0 1",
    target: "d7", solution: ["d1d7"], reward: "otter",
  },

  // ── World 5 · Pawn Island — brave pawns become anything ────────────────
  {
    id: "5-01", world: 5, type: "promote", label: "Grow!", icon: "crown",
    fen: "8/4P3/8/8/8/k7/8/6K1 w - - 0 1",
    solution: ["e7e8q"], reward: "shell",
  },
  {
    id: "5-02", world: 5, type: "promote", label: "Grow!", icon: "crown",
    fen: "4r3/3P4/8/8/8/k7/8/6K1 w - - 0 1",
    solution: ["d7e8q"], reward: "palm",
  },
  {
    id: "5-03", world: 5, type: "promote", label: "March!", icon: "crown",
    fen: "8/8/4P3/1k6/8/8/8/6K1 w - - 0 1",
    solution: ["e6e7", "b5b6", "e7e8q"], reward: "crab",
  },
  {
    id: "5-04", world: 5, type: "promote", label: "Grow!", icon: "crown",
    fen: "5b1r/6P1/8/8/8/k7/8/6K1 w - - 0 1",
    solution: ["g7h8q"], accept: ["g7h8", "g7f8"], reward: "boat",
  },
  {
    id: "5-05", world: 5, type: "promote", label: "Grow!", icon: "crown",
    fen: "r7/1P6/8/8/7k/8/8/6K1 w - - 0 1",
    solution: ["b7a8q"], accept: ["b7a8"], reward: "dolphin",
  },
  {
    id: "5-06", world: 5, type: "promote", label: "Grow!", icon: "crown",
    fen: "2k5/4P3/8/8/8/8/8/6K1 w - - 0 1",
    solution: ["e7e8q"], reward: "turtle",
  },
  {
    // Munch through the wall, then grow.
    id: "5-07", world: 5, type: "promote", label: "March!", icon: "crown",
    fen: "8/6b1/5P2/8/k7/8/8/6K1 w - - 0 1",
    solution: ["f6g7", "a4a5", "g7g8q"], reward: "parrot",
  },
  {
    // Surprise! Only the little knight forks the king AND the queen.
    id: "5-08", world: 5, type: "fork", label: "Surprise!", icon: "crown",
    fen: "8/2k1P3/3q4/8/8/8/8/6K1 w - - 0 1",
    solution: ["e7e8n", "c7b8", "e8d6"], strictPromo: true,
    forkTargets: ["c7", "d6"], reward: "pineapple",
  },

  // ── World 6 · Mate Meadow — checkmates, then mate in two ───────────────
  {
    id: "6-01", world: 6, type: "mate", label: "Mate!", icon: "sun",
    fen: "6k1/5ppp/8/8/8/8/8/4R1K1 w - - 0 1",
    solution: ["e1e8"], accept: "mate", reward: "roses",
  },
  {
    id: "6-02", world: 6, type: "mate", label: "Mate!", icon: "sun",
    fen: "6k1/8/6K1/8/8/8/1Q6/8 w - - 0 1",
    solution: ["b2g7"], accept: "mate", reward: "bunny",
  },
  {
    id: "6-03", world: 6, type: "mate", label: "Mate!", icon: "sun",
    fen: "6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1",
    solution: ["g5f7"], accept: "mate", reward: "rainbow",
  },
  {
    id: "6-04", world: 6, type: "mate", label: "Mate!", icon: "sun",
    fen: "3k4/6R1/8/8/8/8/8/6KR w - - 0 1",
    solution: ["h1h8"], accept: "mate", reward: "startree",
  },
  {
    // Arabian mate: rook and knight, best friends.
    id: "6-05", world: 6, type: "mate", label: "Mate!", icon: "sun",
    fen: "7k/R7/5N2/8/8/8/8/6K1 w - - 0 1",
    solution: ["a7h7"], accept: "mate", reward: "unicorn",
  },
  {
    // Anastasia's mate: the knight closes the door, the rook knocks.
    id: "6-06", world: 6, type: "mate", label: "Mate!", icon: "sun",
    fen: "8/4N1pk/8/8/8/8/5K2/R7 w - - 0 1",
    solution: ["a1h1"], accept: "mate", reward: "peacock",
  },
  {
    id: "6-07", world: 6, type: "mate", label: "Mate!", icon: "sun",
    fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1",
    solution: ["h5f7"], accept: "mate", reward: "castle",
  },
  {
    id: "6-08", world: 6, type: "mate", label: "Mate!", icon: "sun",
    fen: "k7/p1P5/8/8/8/8/8/6K1 w - - 0 1",
    solution: ["c7c8q"], accept: "mate", reward: "shootingstar",
  },
  {
    // Mate in TWO: the rook ladder, one rung at a time.
    id: "6-09", world: 6, type: "mate", label: "Mate in 2!", icon: "sun",
    fen: "8/3k4/R7/8/8/8/1R6/6K1 w - - 0 1",
    solution: ["b2b7", "d7d8", "a6a8"], accept: "mate", reward: "fireworks",
  },
  {
    // Mate in TWO finale: queen check, king cornered, crown the garden.
    id: "6-10", world: 6, type: "mate", label: "Mate in 2!", icon: "sun",
    fen: "k7/p7/K6Q/8/8/8/8/8 w - - 0 1",
    solution: ["h6c6", "a8b8", "c6b7"], accept: "mate", reward: "crown",
  },
];

export function levelIndex(id) {
  return LEVELS.findIndex((l) => l.id === id);
}

export function nextLevel(id) {
  const i = levelIndex(id);
  return i >= 0 && i < LEVELS.length - 1 ? LEVELS[i + 1] : null;
}
