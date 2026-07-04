// Validates every Chess Garden level against real chess rules (chess.js).
// Run: node tools/validate-levels.mjs
import { Chess } from "../vendor/chess.js";
import { LEVELS, WORLDS } from "../js/levels.js";

let failures = 0;
const fail = (id, msg) => {
  failures++;
  console.error(`  ✗ ${id}: ${msg}`);
};

function applyUci(game, uci) {
  return game.move({
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci.length > 4 ? uci[4] : undefined,
  });
}

const FILE = (sq) => sq.charCodeAt(0) - 97;
const RANK = (sq) => sq.charCodeAt(1) - 49;

// Unit step from a toward b if they share a rank, file, or diagonal; else null.
function stepDir(a, b) {
  const df = FILE(b) - FILE(a);
  const dr = RANK(b) - RANK(a);
  if (df === 0 && dr === 0) return null;
  if (df !== 0 && dr !== 0 && Math.abs(df) !== Math.abs(dr)) return null;
  return [Math.sign(df), Math.sign(dr)];
}

// Squares strictly between a and b (assumes stepDir(a, b) is non-null).
function between(a, b) {
  const [df, dr] = stepDir(a, b);
  const out = [];
  let f = FILE(a) + df;
  let r = RANK(a) + dr;
  while (f !== FILE(b) || r !== RANK(b)) {
    out.push(String.fromCharCode(97 + f, 49 + r));
    f += df;
    r += dr;
  }
  return out;
}

// True if any legal move by `color` captures on `sq` in the given position.
function legalCaptureOn(game, sq, color) {
  if (game.turn() !== color) return false;
  return game.moves({ verbose: true }).some((m) => m.to === sq && m.captured);
}

const seen = new Set();
for (const lvl of LEVELS) {
  const problems = failures;

  if (seen.has(lvl.id)) fail(lvl.id, "duplicate id");
  seen.add(lvl.id);
  if (!WORLDS.some((w) => w.id === lvl.world)) fail(lvl.id, "unknown world");
  if (!lvl.reward) fail(lvl.id, "missing reward");
  if (!lvl.label || lvl.label.split(/\s+/).length > 4) fail(lvl.id, "label too long");

  let game;
  try {
    game = new Chess(lvl.fen);
  } catch (e) {
    fail(lvl.id, `bad FEN: ${e.message}`);
    continue;
  }
  if (game.turn() !== "w") fail(lvl.id, "not white to move");
  if (lvl.type !== "save" && game.inCheck())
    fail(lvl.id, "white unexpectedly starts in check");
  if (lvl.type === "save" && !game.inCheck())
    fail(lvl.id, "save-level must start in check");

  // Play out the whole solution line; player at even indices, scripted black
  // replies at odd indices. Every move (both sides) must be legal.
  const playerMoves = [];
  let ok = true;
  for (let i = 0; i < lvl.solution.length; i++) {
    const expectTurn = i % 2 === 0 ? "w" : "b";
    if (game.turn() !== expectTurn) {
      fail(lvl.id, `solution step ${i}: wrong side to move`);
      ok = false;
      break;
    }
    let mv;
    try {
      mv = applyUci(game, lvl.solution[i]);
    } catch {
      mv = null;
    }
    if (!mv) {
      fail(lvl.id, `solution step ${i} (${lvl.solution[i]}) is illegal`);
      ok = false;
      break;
    }
    if (i % 2 === 0) playerMoves.push(mv);
  }
  if (!ok) continue;
  const firstMove = playerMoves[0];
  const lastPlayer = playerMoves.at(-1);
  const endsOnPlayer = lvl.solution.length % 2 === 1;

  // Position right after the player's FIRST move (for fork/pin/catch checks).
  const afterFirst = new Chess(lvl.fen);
  applyUci(afterFirst, lvl.solution[0]);

  switch (lvl.type) {
    case "move": {
      if (!endsOnPlayer) fail(lvl.id, "solution must end on a player move");
      if (lastPlayer.to !== lvl.target) fail(lvl.id, "solution doesn't reach target");
      for (const pm of playerMoves)
        if (pm.captured) fail(lvl.id, "move-level shouldn't capture");
      if (game.inCheck()) fail(lvl.id, "move-level shouldn't give check");
      break;
    }
    case "castle": {
      if (!firstMove.flags.includes("k") && !firstMove.flags.includes("q"))
        fail(lvl.id, "first move isn't castling");
      if (firstMove.to !== lvl.target)
        fail(lvl.id, "target isn't the king's castling destination");
      break;
    }
    case "catch": {
      if (firstMove.to !== lvl.target) fail(lvl.id, "capture not on target square");
      if (!firstMove.captured) fail(lvl.id, "solution isn't a capture");
      if (lvl.preyAt) {
        if (!firstMove.flags.includes("e"))
          fail(lvl.id, "preyAt set but move isn't en passant");
        const prey = new Chess(lvl.fen).get(lvl.preyAt);
        if (!prey || prey.color !== "b" || prey.type !== "p")
          fail(lvl.id, `preyAt ${lvl.preyAt} has no black pawn`);
      }
      // Safe capture: no LEGAL black reply may recapture on the landing square.
      if (legalCaptureOn(afterFirst, lvl.target, "b"))
        fail(lvl.id, "capture is not safe (recapture exists)");
      // Decoys are bait: each holds a black piece that IS defended.
      for (const sq of lvl.decoys ?? []) {
        const g0 = new Chess(lvl.fen);
        const piece = g0.get(sq);
        if (!piece || piece.color !== "b")
          fail(lvl.id, `decoy ${sq} has no black piece`);
        else if (g0.attackers(sq, "b").length === 0)
          fail(lvl.id, `decoy ${sq} isn't defended (it's a free catch)`);
      }
      break;
    }
    case "save":
      if (game.inCheck() && game.turn() === "w") fail(lvl.id, "still in check");
      break;
    case "fork": {
      if (!lvl.forkTargets || lvl.forkTargets.length !== 2)
        fail(lvl.id, "fork needs exactly 2 forkTargets");
      for (const sq of lvl.forkTargets) {
        const piece = afterFirst.get(sq);
        if (sq !== firstMove.to && (!piece || piece.color !== "b"))
          fail(lvl.id, `forkTarget ${sq} has no black piece`);
        const attackers = afterFirst.attackers(sq, "w");
        if (!attackers.includes(firstMove.to) && sq !== firstMove.to)
          fail(lvl.id, `forker doesn't attack ${sq}`);
      }
      // Safe fork: no LEGAL black move may capture the forking piece (a pinned
      // capture or a king stepping onto a defended square doesn't count).
      if (legalCaptureOn(afterFirst, firstMove.to, "b"))
        fail(lvl.id, "forking piece can be captured");
      break;
    }
    case "pin": {
      if (!lvl.pinTargets || lvl.pinTargets.length !== 2) {
        fail(lvl.id, "pin needs exactly 2 pinTargets [front, back]");
        break;
      }
      const M = firstMove.to;
      const [front, back] = lvl.pinTargets;
      const d1 = stepDir(M, front);
      const d2 = stepDir(front, back);
      if (!d1 || !d2 || d1[0] !== d2[0] || d1[1] !== d2[1]) {
        fail(lvl.id, `${M}, ${front}, ${back} aren't collinear in that order`);
        break;
      }
      for (const sq of [...between(M, front), ...between(front, back)]) {
        if (afterFirst.get(sq)) fail(lvl.id, `pin line blocked at ${sq}`);
      }
      const fp = afterFirst.get(front);
      const bp = afterFirst.get(back);
      if (!fp || fp.color !== "b") fail(lvl.id, `pin front ${front} has no black piece`);
      if (!bp || bp.color !== "b") fail(lvl.id, `pin back ${back} has no black piece`);
      const kingIn = [fp, bp].some((p) => p && p.color === "b" && p.type === "k");
      if (!kingIn) fail(lvl.id, "neither pin target is the black king");
      if (!afterFirst.attackers(front, "w").includes(M))
        fail(lvl.id, `pinning piece doesn't attack ${front}`);
      // Safety: any black capture on M must allow a white recapture on M.
      const g3 = new Chess(afterFirst.fen());
      for (const bm of g3.moves({ verbose: true })) {
        if (bm.to !== M || !bm.captured) continue;
        g3.move(bm);
        const recap = g3.moves({ verbose: true }).some((m) => m.to === M && m.captured);
        g3.undo();
        if (!recap) fail(lvl.id, `black takes on ${M} (${bm.san}) with no recapture`);
      }
      break;
    }
    case "mate":
      if (!game.isCheckmate()) fail(lvl.id, "solution is not checkmate");
      break;
    case "promote": {
      if (!endsOnPlayer) fail(lvl.id, "solution must end on a player move");
      if (!lastPlayer.promotion)
        fail(lvl.id, `final move ${lvl.solution.at(-1)} isn't a promotion`);
      break;
    }
    default:
      fail(lvl.id, `unknown type ${lvl.type}`);
  }

  // accept-list entries must be legal in the position the FINAL player move
  // is played from (for single-move solutions that's the starting position).
  if (Array.isArray(lvl.accept)) {
    const g4 = new Chess(lvl.fen);
    for (let i = 0; i < lvl.solution.length - 1; i++) applyUci(g4, lvl.solution[i]);
    const legal = g4.moves({ verbose: true });
    for (const a of lvl.accept) {
      const hit = legal.find((m) => m.from === a.slice(0, 2) && m.to === a.slice(2, 4));
      if (!hit) fail(lvl.id, `accept move ${a} is illegal`);
    }
  }

  if (failures === problems) console.log(`  ✓ ${lvl.id} (${lvl.type})`);
}

console.log(
  failures === 0
    ? `\nAll ${LEVELS.length} levels valid ✅`
    : `\n${failures} problem(s) found ❌`
);
process.exit(failures ? 1 : 0);
