// Puzzle screen controller: objectives, move judging, scripted replies,
// gentle wrong-move handling, escalating visual hints, celebrations.

import { Chess } from "../vendor/chess.js";
import { Board } from "./board.js";
import { sfx } from "./sfx.js";
import { progress } from "./storage.js";
import { rewardEmoji } from "./garden.js";
import { pieceSVG } from "./pieces.js";

const TYPE_ICON = { move: "🎯", catch: "🍎", save: "🛡️", fork: "⚡", pin: "📌", castle: "🏰", promote: "👑", mate: "🌞" };
const HINT_DELAY = 6500;

export class Puzzle {
  constructor(els, { onSolved, onNext, onHome }) {
    this.els = els; // { boardRoot, chip, toast, promoOverlay, winOverlay, ... }
    this.onSolved = onSolved;
    this.onNext = onNext;
    this.onHome = onHome;
    this.board = new Board(els.boardRoot, {
      onSelect: (sq) => this._select(sq),
      onTry: (from, to) => this._try(from, to),
      onBadDrop: () => this._nudgeSoon(),
    });
    this._bindPromo();
  }

  start(level) {
    this.level = level;
    this.chess = new Chess(level.fen);
    this.step = 0;          // index into level.solution (plies)
    this.wrong = 0;
    this.hintStage = 0;
    this.busy = false;
    this.board.locked = false;
    this.board.clearMarks();
    this.board.clearHints();
    this.board.setPosition(this.chess);
    this.els.winOverlay.classList.remove("show");
    this.els.promoOverlay.classList.remove("show");
    this._decorate();
    this._chipObjective();
    this._armHint();
  }

  stop() {
    clearTimeout(this._hintTimer);
  }

  /* ── objective decorations ─────────────────────────────────────── */

  _decorate() {
    const l = this.level;
    this.board.clearMarks();
    const done = this.step >= l.solution.length;
    if ((l.type === "move" || l.type === "castle") && !done) this.board.setStar(l.target);
    if (l.type === "catch") {
      this.board.setPrey(l.preyAt ?? l.target);
      for (const sq of l.decoys ?? []) this.board.setPrey(sq);
    }
    if (l.type === "save" || this.chess.inCheck()) {
      const k = this._kingSquare("w");
      if (k && this.chess.inCheck()) this.board.dangerGlow(k, true);
    }
  }

  _kingSquare(color) {
    for (const row of this.chess.board())
      for (const cell of row)
        if (cell && cell.type === "k" && cell.color === color) return cell.square;
    return null;
  }

  _chipObjective() {
    const l = this.level;
    this.els.chip.innerHTML =
      `<span class="chip-icon">${TYPE_ICON[l.type]}</span><span>${l.label}</span>`;
    this.els.chip.classList.remove("bump");
    void this.els.chip.offsetWidth;
    this.els.chip.classList.add("bump");
  }

  /* ── selection ─────────────────────────────────────────────────── */

  _select(sq) {
    if (this.busy) return;
    if (!sq) { this.board.clearSelection(); return; }
    const moves = this.chess.moves({ square: sq, verbose: true });
    if (!moves.length) { this.board.wiggle(sq); sfx.tap(); return; }
    this.board.select(sq, moves.map((m) => m.to));
    sfx.select();
    this._armHint(); // interacting: give them time before the next hint
  }

  /* ── move attempt ──────────────────────────────────────────────── */

  async _try(from, to) {
    if (this.busy) return;
    const candidates = this.chess.moves({ square: from, verbose: true })
      .filter((m) => m.to === to);
    if (!candidates.length) { this.board.wiggle(from); return; }

    let promotion;
    if (candidates[0].promotion) {
      promotion = await this._pickPromotion();
      if (!promotion) { this.board.clearSelection(); return; }
    }

    if (this._accepted(from, to, promotion)) {
      this._applyGood(from, to, promotion);
    } else {
      this._applyWrong(from, to);
    }
  }

  _accepted(from, to, promotion) {
    const l = this.level;
    const uci = from + to;
    // exact compare: promo piece free unless strictPromo demands the full uci
    const exact = (sol) =>
      l.strictPromo ? sol === uci + (promotion ?? "") : sol.startsWith(uci);
    // intermediate player moves must follow the scripted line
    if (this.step < l.solution.length - 1) return exact(l.solution[this.step]);
    // the FINAL player move is governed by `accept`
    const acc = l.accept;
    if (acc === "any") return true;
    if (acc === "mate") {
      const probe = new Chess(this.chess.fen());
      probe.move({ from, to, promotion });
      return probe.isCheckmate();
    }
    if (Array.isArray(acc)) return acc.includes(uci);
    return exact(l.solution[this.step]);
  }

  async _applyGood(from, to, promotion) {
    this.busy = true;
    clearTimeout(this._hintTimer);
    this.board.clearHints();
    this.board.clearSelection();
    const l = this.level;
    const mv = this.chess.move({ from, to, promotion });

    // clear objective marks that this move consumed
    this.board.removeMark(to);
    if (l.preyAt) this.board.removeMark(l.preyAt); // en passant: victim ≠ landing square
    await this.board.animateMove(mv);
    this.board.lastMove(from, to);
    mv.captured ? sfx.capture() : sfx.move();

    const mate = this.chess.isCheckmate();
    const glowSqs = l.forkTargets ?? l.pinTargets;
    if (glowSqs && this.step === 0) {
      this.board.forkGlow(glowSqs);
      this._toast(l.label, l.forkTargets ? "⚡" : "📌");
      sfx.good();
      await wait(900);
    } else if (this.chess.inCheck() && !mate) {
      const k = this._kingSquare("b");
      if (k) this.board.dangerGlow(k, true);
      this._toast("Check!", "❗");
      sfx.check();
    }

    this.step++;
    if (mate || this.step >= l.solution.length) {
      await wait(mate ? 500 : 350);
      this._win(mate);
      return;
    }

    // scripted black reply
    await wait(520);
    const reply = l.solution[this.step];
    const rmv = this.chess.move({ from: reply.slice(0, 2), to: reply.slice(2, 4) });
    await this.board.animateMove(rmv);
    this.board.lastMove(rmv.from, rmv.to);
    sfx.move();
    this.step++;
    this.hintStage = 0;
    this.wrong = 0;
    this._decorate();
    this._armHint();
    this.busy = false;
  }

  async _applyWrong(from, to) {
    this.busy = true;
    this.board.clearSelection();
    sfx.wrong();
    // Guarded bait: if the wrong move was a capture, show WHY it fails.
    const cand = this.chess.moves({ square: from, verbose: true })
      .find((m) => m.to === to);
    const guarded = Boolean(cand?.captured);
    this._toast(guarded ? "Guarded!" : "Try again", guarded ? "🛡️" : "🌱");
    await this.board.bounceMove(from, to);
    if (guarded) {
      const defenders = this.chess.attackers(to, "b");
      if (defenders.length) {
        for (const sq of defenders) this.board.dangerGlow(sq, true);
        await wait(1200);
        for (const sq of defenders) this.board.dangerGlow(sq, false);
      }
    }
    this.wrong++;
    if (this.wrong >= 2) this._nudge(); // escalate hint right away
    this._armHint();
    this.busy = false;
  }

  /* ── hints ─────────────────────────────────────────────────────── */

  _armHint() {
    clearTimeout(this._hintTimer);
    if (this.hintStage >= 3) return;
    this._hintTimer = setTimeout(() => this._nudge(), HINT_DELAY);
  }

  _nudgeSoon() { this._armHint(); }

  /** Manual or automatic hint escalation: piece → square → arrow. */
  _nudge() {
    if (this.busy || this.hintStage >= 3) return;
    this.hintStage++;
    const sol = this.level.solution[this.step];
    if (!sol) return;
    const from = sol.slice(0, 2), to = sol.slice(2, 4);
    this.board.clearHints();
    this.board.hintPiece(from);
    if (this.hintStage >= 2) this.board.hintSquare(to);
    if (this.hintStage >= 3) this.board.hintArrow(from, to);
    sfx.hint();
    this._armHint();
  }

  hintButton() {
    clearTimeout(this._hintTimer);
    this._nudge();
  }

  /* ── undo / restart ────────────────────────────────────────────── */

  undo() {
    if (this.busy || this.step === 0) return;
    // Roll back to the previous player-turn boundary (player move + reply).
    const back = this.step % 2 === 0 ? 2 : 1;
    for (let i = 0; i < back; i++) this.chess.undo();
    this.step -= back;
    this.board.setPosition(this.chess);
    this.board.clearHints();
    this.hintStage = 0;
    this._decorate();
    this._armHint();
    sfx.tap();
  }

  restart() {
    if (this.busy) return;
    this.start(this.level);
    sfx.tap();
  }

  /* ── promotion picker ──────────────────────────────────────────── */

  _bindPromo() {
    const box = this.els.promoOverlay.querySelector(".promo-choices");
    box.innerHTML = ["q", "r", "b", "n"].map((p) =>
      `<button class="promo-btn" data-p="${p}">${pieceSVG(p, "w")}</button>`).join("");
    box.addEventListener("click", (e) => {
      const btn = e.target.closest(".promo-btn");
      if (btn && this._promoResolve) {
        sfx.pop();
        this.els.promoOverlay.classList.remove("show");
        const r = this._promoResolve;
        this._promoResolve = null;
        r(btn.dataset.p);
      }
    });
  }

  _pickPromotion() {
    this.els.promoOverlay.classList.add("show");
    sfx.reward();
    return new Promise((res) => { this._promoResolve = res; });
  }

  /* ── celebration ───────────────────────────────────────────────── */

  _win(mate) {
    clearTimeout(this._hintTimer);
    this.board.locked = true;
    const l = this.level;
    const firstTime = progress.markSolved(l.id);
    mate ? sfx.mate() : sfx.win();

    const label =
      mate ? "Mate!" : l.type === "fork" || l.type === "pin" ? l.label : "Goal!";
    const ov = this.els.winOverlay;
    ov.querySelector(".win-label").textContent = label;
    ov.querySelector(".win-reward").textContent = rewardEmoji(l.reward);
    ov.classList.toggle("big", mate);
    this._confetti(ov.querySelector(".confetti"), mate ? 56 : 32);
    setTimeout(() => {
      ov.classList.add("show");
      setTimeout(() => sfx.reward(), 500);
    }, mate ? 550 : 350);
    this.onSolved?.(l, firstTime);
  }

  _confetti(host, n) {
    const colors = ["#ffd166", "#ff8a5c", "#8fd0e8", "#b088f9", "#7fb069", "#ff9fb2"];
    let html = "";
    for (let i = 0; i < n; i++) {
      const left = 5 + Math.random() * 90;
      const delay = Math.random() * 0.7;
      const dur = 1.6 + Math.random() * 1.4;
      const size = 7 + Math.random() * 8;
      const c = colors[i % colors.length];
      const round = Math.random() > 0.5 ? "50%" : "20%";
      html += `<i style="left:${left}%;width:${size}px;height:${size * 0.6}px;
        background:${c};border-radius:${round};
        animation-delay:${delay}s;animation-duration:${dur}s"></i>`;
    }
    host.innerHTML = html;
  }

  /* ── tiny toast ────────────────────────────────────────────────── */

  _toast(text, icon) {
    const t = this.els.toast;
    t.innerHTML = `<span>${icon}</span> ${text}`;
    t.classList.remove("show");
    void t.offsetWidth;
    t.classList.add("show");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => t.classList.remove("show"), 1400);
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
