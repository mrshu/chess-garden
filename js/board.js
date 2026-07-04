// The chess board: rendering, tap-to-move, drag-and-drop, highlights and hints.
// Pure view component — legality and puzzle logic live in puzzle.js, which
// feeds this component via the handler callbacks.

import { pieceSVG } from "./pieces.js";

const FILES = "abcdefgh";

export function sqXY(sq) {
  return { x: FILES.indexOf(sq[0]) * 12.5, y: (8 - +sq[1]) * 12.5 };
}

export class Board {
  /**
   * handlers:
   *  onTry(from, to)   — player attempts a move (already screened as a legal
   *                      destination by showMoves; still re-checked upstream)
   *  onSelect(sq|null) — selection changed (used to reset hint timers)
   */
  constructor(root, handlers) {
    this.root = root;
    this.handlers = handlers;
    this.els = new Map();      // square -> piece element
    this.selected = null;
    this.dests = new Set();    // legal destinations for current selection
    this.locked = false;       // ignore input during animations/celebration
    this._build();
    this._bindPointer();
  }

  _build() {
    this.root.classList.add("board");
    let squares = "";
    for (let r = 8; r >= 1; r--) {
      for (let f = 0; f < 8; f++) {
        const sq = FILES[f] + r;
        const light = (f + r) % 2 === 1;
        squares += `<div class="sq ${light ? "light" : "dark"}" data-sq="${sq}"></div>`;
      }
    }
    this.root.innerHTML = `
      <div class="squares">${squares}</div>
      <div class="marks"></div>
      <div class="pieces"></div>
      <svg class="arrow-layer" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <marker id="arrowhead" viewBox="0 0 10 10" refX="7" refY="5"
            markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 Q3,5 0,0 Z" fill="var(--hint)"/>
          </marker>
        </defs>
        <line class="hint-arrow" x1="0" y1="0" x2="0" y2="0" opacity="0"
          stroke="var(--hint)" stroke-width="2.6" stroke-linecap="round"
          marker-end="url(#arrowhead)"/>
      </svg>`;
    this.marksEl = this.root.querySelector(".marks");
    this.piecesEl = this.root.querySelector(".pieces");
    this.arrowEl = this.root.querySelector(".hint-arrow");
  }

  sqEl(sq) { return this.root.querySelector(`.sq[data-sq="${sq}"]`); }

  /* ── position ───────────────────────────────────────────────────── */

  setPosition(chess) {
    this.piecesEl.innerHTML = "";
    this.els.clear();
    for (const row of chess.board()) {
      for (const cell of row) {
        if (!cell) continue;
        this._addPiece(cell.square, cell.type, cell.color);
      }
    }
    this.clearSelection();
  }

  _addPiece(sq, type, color) {
    const el = document.createElement("div");
    el.className = `piece ${color === "w" ? "cream" : "plum"}`;
    el.dataset.sq = sq;
    el.dataset.type = type;
    el.dataset.color = color;
    el.innerHTML = pieceSVG(type, color);
    this._place(el, sq);
    this.piecesEl.appendChild(el);
    this.els.set(sq, el);
    return el;
  }

  _place(el, sq) {
    const { x, y } = sqXY(sq);
    el.style.left = x + "%";
    el.style.top = y + "%";
    el.dataset.sq = sq;
  }

  /** Animate a (already validated) move. Returns a promise. */
  animateMove({ from, to, captured, promotion, color, flags = "" }) {
    const el = this.els.get(from);
    if (!el) return Promise.resolve();
    this.els.delete(from);
    // En passant: the captured pawn sits beside the destination, not on it.
    const victimSq = flags.includes("e") ? to[0] + from[1] : to;
    const victim = this.els.get(victimSq);
    if (victim) this.els.delete(victimSq);
    this.els.set(to, el);
    el.classList.add("moving");
    this._place(el, to);
    // Castling: the rook glides alongside the king.
    let rook = null;
    if (flags.includes("k") || flags.includes("q")) {
      const rank = from[1];
      const rookFrom = (flags.includes("k") ? "h" : "a") + rank;
      const rookTo = (flags.includes("k") ? "f" : "d") + rank;
      rook = this.els.get(rookFrom);
      if (rook) {
        this.els.delete(rookFrom);
        this.els.set(rookTo, rook);
        rook.classList.add("moving");
        this._place(rook, rookTo);
      }
    }
    return new Promise((res) => {
      setTimeout(() => {
        if (victim) {
          victim.classList.add("poof");
          setTimeout(() => victim.remove(), 380);
        }
        el.classList.remove("moving");
        el.classList.add("landed");
        setTimeout(() => el.classList.remove("landed"), 350);
        if (rook) {
          rook.classList.remove("moving");
          rook.classList.add("landed");
          setTimeout(() => rook.classList.remove("landed"), 350);
        }
        if (promotion) {
          el.innerHTML = pieceSVG(promotion, color);
          el.dataset.type = promotion;
          el.classList.add("promoted");
          setTimeout(() => el.classList.remove("promoted"), 700);
        }
        res();
      }, 300);
    });
  }

  /** Wrong move: slide out, gentle wiggle, slide home. Board state unchanged. */
  bounceMove(from, to) {
    const el = this.els.get(from);
    if (!el) return Promise.resolve();
    this.locked = true;
    const victim = this.els.get(to);
    el.classList.add("moving");
    this._place(el, to);
    return new Promise((res) => {
      setTimeout(() => {
        if (victim) victim.style.opacity = "0.35";
        el.classList.add("nope");
        setTimeout(() => {
          el.classList.remove("nope");
          this._place(el, from);
          setTimeout(() => {
            el.classList.remove("moving");
            if (victim) victim.style.opacity = "";
            this.locked = false;
            res();
          }, 320);
        }, 420);
      }, 300);
    });
  }

  /** Illegal tap/drop: little wiggle in place. */
  wiggle(sq) {
    const el = this.els.get(sq);
    if (!el) return;
    el.classList.add("nope");
    setTimeout(() => el.classList.remove("nope"), 450);
  }

  /* ── selection & input ──────────────────────────────────────────── */

  clearSelection() {
    this.selected = null;
    this.dests = new Set();
    this.root.querySelectorAll(".sq.sel, .sq.dest, .sq.prey-dest").forEach((s) =>
      s.classList.remove("sel", "dest", "prey-dest"));
  }

  select(sq, dests) {
    this.clearSelection();
    this.selected = sq;
    this.dests = new Set(dests);
    this.sqEl(sq)?.classList.add("sel");
    for (const d of dests) {
      const cls = this.els.has(d) ? "prey-dest" : "dest";
      this.sqEl(d)?.classList.add(cls);
    }
  }

  _sqFromEvent(e) {
    const rect = this.root.getBoundingClientRect();
    const f = Math.floor(((e.clientX - rect.left) / rect.width) * 8);
    const r = 8 - Math.floor(((e.clientY - rect.top) / rect.height) * 8);
    if (f < 0 || f > 7 || r < 1 || r > 8) return null;
    return FILES[f] + r;
  }

  _bindPointer() {
    let drag = null;
    const DRAG_START_PX = 8;

    this.root.addEventListener("pointerdown", (e) => {
      if (this.locked) return;
      const sq = this._sqFromEvent(e);
      if (!sq) return;
      e.preventDefault();
      const el = this.els.get(sq);
      const mine = el && el.dataset.color === "w";

      if (this.selected && this.dests.has(sq)) {
        // tap-to-move onto a legal destination (may hold an enemy piece)
        this.handlers.onTry(this.selected, sq);
        return;
      }
      if (mine) {
        drag = { sq, el, x0: e.clientX, y0: e.clientY, moved: false };
        this.handlers.onSelect(sq); // controller calls board.select() with dests
      } else if (this.selected) {
        this.clearSelection();
        this.handlers.onSelect(null);
      }
    });

    window.addEventListener("pointermove", (e) => {
      if (!drag || this.locked) return;
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.moved && Math.hypot(dx, dy) < DRAG_START_PX) return;
      if (!drag.moved) {
        drag.moved = true;
        drag.el.classList.add("dragging");
      }
      const rect = this.root.getBoundingClientRect();
      drag.el.style.transform =
        `translate(${(dx / rect.width) * 800}%, ${(dy / rect.height) * 800}%) scale(1.18)`;
      const over = this._sqFromEvent(e);
      this.root.querySelectorAll(".sq.hover").forEach((s) => s.classList.remove("hover"));
      if (over && this.dests.has(over)) this.sqEl(over)?.classList.add("hover");
    }, { passive: true });

    window.addEventListener("pointerup", (e) => {
      if (!drag) return;
      const d = drag;
      drag = null;
      this.root.querySelectorAll(".sq.hover").forEach((s) => s.classList.remove("hover"));
      if (!d.moved) return; // simple tap: selection already handled on pointerdown
      d.el.classList.remove("dragging");
      d.el.style.transform = "";
      const to = this.locked ? null : this._sqFromEvent(e);
      if (to && to !== d.sq && this.dests.has(to)) {
        this.handlers.onTry(d.sq, to);
      } else if (to && to !== d.sq) {
        this.wiggle(d.sq);
        this.handlers.onBadDrop?.(d.sq);
      }
    });

    this.root.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
  }

  /* ── marks, glows, hints ────────────────────────────────────────── */

  setStar(sq) {
    this._mark(sq, "star", "✦");
  }

  setPrey(sq) {
    this.els.get(sq)?.classList.add("prey");
    this._mark(sq, "prey-ring", "");
  }

  dangerGlow(sq, on = true) {
    this.sqEl(sq)?.classList.toggle("danger", on);
    this.els.get(sq)?.classList.toggle("worried", on);
  }

  forkGlow(sqs) {
    for (const sq of sqs) {
      this.sqEl(sq)?.classList.add("forked");
      this.els.get(sq)?.classList.add("worried");
    }
  }

  lastMove(from, to) {
    this.root.querySelectorAll(".sq.last").forEach((s) => s.classList.remove("last"));
    this.sqEl(from)?.classList.add("last");
    this.sqEl(to)?.classList.add("last");
  }

  _mark(sq, cls, txt) {
    const { x, y } = sqXY(sq);
    const m = document.createElement("div");
    m.className = `mark ${cls}`;
    m.dataset.sq = sq;
    m.style.left = x + "%";
    m.style.top = y + "%";
    if (txt) m.textContent = txt;
    this.marksEl.appendChild(m);
  }

  removeMark(sq) {
    this.marksEl.querySelectorAll(`.mark[data-sq="${sq}"]`).forEach((m) => m.remove());
  }

  clearMarks() {
    this.marksEl.innerHTML = "";
    this.root.querySelectorAll(".sq.danger, .sq.forked, .sq.last").forEach((s) =>
      s.classList.remove("danger", "forked", "last"));
    this.piecesEl.querySelectorAll(".prey, .worried").forEach((p) =>
      p.classList.remove("prey", "worried"));
  }

  hintPiece(sq) { this.els.get(sq)?.classList.add("hint-pulse"); }
  hintSquare(sq) { this.sqEl(sq)?.classList.add("hint-sq"); }

  hintArrow(from, to) {
    const a = sqXY(from), b = sqXY(to);
    this.arrowEl.setAttribute("x1", a.x + 6.25);
    this.arrowEl.setAttribute("y1", a.y + 6.25);
    this.arrowEl.setAttribute("x2", b.x + 6.25);
    this.arrowEl.setAttribute("y2", b.y + 6.25);
    this.arrowEl.setAttribute("opacity", "1");
  }

  clearHints() {
    this.piecesEl.querySelectorAll(".hint-pulse").forEach((p) => p.classList.remove("hint-pulse"));
    this.root.querySelectorAll(".hint-sq").forEach((s) => s.classList.remove("hint-sq"));
    this.arrowEl.setAttribute("opacity", "0");
  }

  celebratePiece(sq) {
    this.els.get(sq)?.classList.add("hero");
  }
}
