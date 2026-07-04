# 🌷 Chess Garden

A gentle, mobile-first chess puzzle adventure for children aged 6–9.
Real chess, almost no text, warm game feel: solving puzzles makes a magical
garden grow.

## Play

```bash
npm start          # serves at http://localhost:8080
```

Any static file server works — the game is plain HTML/CSS/ES modules with no
build step. Progress is saved locally in the browser (`localStorage`); there
are no accounts, ads, chat, or network calls (besides one Google font, with a
system fallback).

## What's inside

- **55 handcrafted levels** across 6 worlds:
  - 🌱 *Piece Garden* — learn how each piece moves (glowing star targets)
  - 🏰 *Check Castle* — safe captures and escaping check
  - 🍄 *Fork Forest* — one move, two threats
  - 🪷 *Pin Pond* — pins and skewers
  - 🏝️ *Pawn Island* — promote brave pawns (child picks the new piece)
  - 👑 *Mate Meadow* — checkmate in one, biggest celebration
- Real rules via [chess.js] (vendored in `vendor/`): legality, check,
  checkmate, promotion — plus puzzles for castling, en passant,
  guarded-bait captures, knight mazes, underpromotion, and mate-in-two.
- Tap-to-move **and** drag-and-drop, legal-move dots, last-move highlight,
  undo, restart.
- Three-stage automatic visual hints: pulse the piece → glow the square →
  draw an arrow. No reading required anywhere (max 2 words on screen).
- Gentle failure: wrong moves slide out, wiggle, and slide home with a
  "Try again" chip.
- Garden home screen where every solved puzzle adds a visible sticker
  (flowers, animals, fountain, castle…), plus a quiet parent corner
  (sound toggle, hold-to-reset).
- All sound effects are synthesized with WebAudio — no audio assets.

## Code layout

```
index.html            app shell (title / garden / map / puzzle + overlays)
css/style.css         all styling and animations
js/levels.js          level data — add new levels here
js/pieces.js          SVG character chess pieces
js/board.js           board view: input, animation, highlights, hints
js/puzzle.js          puzzle flow: judging, hints, celebrations
js/garden.js          garden scene + reward stickers
js/main.js            screen router and wiring
js/storage.js         localStorage progress
js/sfx.js             WebAudio sound effects
tools/validate-levels.mjs   proves every level with chess.js
```

## Adding levels

Append an object to `js/levels.js`:

```js
{
  id: "6-11", world: 6, type: "mate", label: "Mate!", icon: "sun",
  fen: "…", solution: ["e1e8"], accept: "mate", reward: "sunflower",
}
```

then register the reward sticker in `js/garden.js` (`GARDEN_ITEMS`) and run:

```bash
npm test           # validates FENs, legality, mates, safe captures, forks
```

[chess.js]: https://github.com/jhlywa/chess.js
