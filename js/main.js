// App shell: screen routing, garden, level map, settings, celebration flow.

import { LEVELS, WORLDS, nextLevel } from "./levels.js";
import { progress } from "./storage.js";
import { renderGarden, earnedRewards, rewardEmoji } from "./garden.js";
import { Puzzle } from "./puzzle.js";
import { sfx, setSoundEnabled } from "./sfx.js";
import { pieceSVG } from "./pieces.js";

const $ = (sel) => document.querySelector(sel);
const TYPE_ICON = { move: "🎯", catch: "🍎", save: "🛡️", fork: "⚡", pin: "📌", castle: "🏰", promote: "👑", mate: "🌞" };

setSoundEnabled(progress.soundOn);

/* ── screens ─────────────────────────────────────────────────────── */

const screens = ["title", "garden", "map", "puzzle"];
let current = "title";
let newestReward = null;

function show(name) {
  current = name;
  $("#ov-win").classList.remove("show");
  for (const s of screens) {
    $("#s-" + s).classList.toggle("active", s === name);
  }
  if (name === "garden") paintGarden();
  if (name === "map") paintMap();
}

/* ── title ───────────────────────────────────────────────────────── */

$("#title-knight").innerHTML = pieceSVG("n", "w");
$("#title-pawn").innerHTML = pieceSVG("p", "b");
$("#btn-play").addEventListener("click", () => {
  sfx.pop();
  show("garden");
});

/* ── garden ──────────────────────────────────────────────────────── */

function paintGarden() {
  const earned = earnedRewards(progress.solvedIds());
  renderGarden($("#garden-svg"), new Set(earned), newestReward);
  if (newestReward) {
    sfx.reward();
    newestReward = null;
  }
  const n = progress.solvedCount();
  $("#garden-count").textContent = `${n} / ${LEVELS.length}`;
  const done = n >= LEVELS.length;
  $("#btn-garden-play").classList.toggle("done", done);
  $("#btn-garden-play").innerHTML = done
    ? "🏆" : `<span class="play-tri">▶</span>`;
}

$("#btn-garden-play").addEventListener("click", () => {
  sfx.pop();
  startLevel(progress.firstUnsolved());
});
$("#btn-map").addEventListener("click", () => { sfx.tap(); show("map"); });
$("#btn-settings").addEventListener("click", () => {
  sfx.tap();
  $("#ov-settings").classList.add("show");
  $("#tgl-sound").checked = progress.soundOn;
});

/* ── map ─────────────────────────────────────────────────────────── */

function paintMap() {
  const host = $("#map-worlds");
  let html = "";
  for (const w of WORLDS) {
    const lv = LEVELS.filter((l) => l.world === w.id);
    html += `<div class="world" style="--wc:${w.color}">
      <div class="world-head"><span class="world-icon">${w.icon}</span>
        <span class="world-name">${w.name}</span></div>
      <div class="world-levels">`;
    for (const l of lv) {
      const solved = progress.isSolved(l.id);
      const open = progress.isUnlocked(l.id);
      const cls = solved ? "solved" : open ? "open" : "locked";
      const inner = solved ? "⭐" : open ? TYPE_ICON[l.type] : "🌰";
      html += `<button class="lvl ${cls}" data-id="${l.id}" ${open ? "" : "disabled"}>
        <span class="lvl-face">${inner}</span>
        <span class="lvl-num">${l.id.split("-")[1].replace(/^0/, "")}</span>
      </button>`;
    }
    html += `</div></div>`;
  }
  host.innerHTML = html;
}

$("#map-worlds").addEventListener("click", (e) => {
  const btn = e.target.closest(".lvl");
  if (!btn || btn.disabled) return;
  const lvl = LEVELS.find((l) => l.id === btn.dataset.id);
  if (lvl) { sfx.pop(); startLevel(lvl); }
});
$("#btn-map-back").addEventListener("click", () => { sfx.tap(); show("garden"); });

/* ── puzzle ──────────────────────────────────────────────────────── */

const puzzle = new Puzzle(
  {
    boardRoot: $("#board"),
    chip: $("#obj-chip"),
    toast: $("#toast"),
    promoOverlay: $("#ov-promo"),
    winOverlay: $("#ov-win"),
  },
  {
    onSolved: (lvl, firstTime) => {
      if (firstTime) newestReward = lvl.reward;
      $("#ov-win .win-next").style.display = nextLevel(lvl.id) ? "" : "none";
    },
  }
);

let activeLevel = null;

function startLevel(lvl) {
  activeLevel = lvl;
  const w = WORLDS.find((x) => x.id === lvl.world);
  $("#pz-world").textContent = w.icon;
  $("#pz-id").textContent = lvl.id.split("-")[1].replace(/^0/, "");
  document.documentElement.style.setProperty("--wc", w.color);
  show("puzzle");
  puzzle.start(lvl);
}

$("#btn-pz-back").addEventListener("click", () => {
  sfx.tap(); puzzle.stop(); show("map");
});
$("#btn-undo").addEventListener("click", () => puzzle.undo());
$("#btn-restart").addEventListener("click", () => puzzle.restart());
$("#btn-hint").addEventListener("click", () => { sfx.tap(); puzzle.hintButton(); });

$("#ov-win .win-next").addEventListener("click", () => {
  sfx.pop();
  const nxt = nextLevel(activeLevel.id);
  if (nxt) startLevel(nxt); else show("garden");
});
$("#ov-win .win-home").addEventListener("click", () => {
  sfx.tap(); puzzle.stop(); show("garden");
});
$("#ov-win .win-again").addEventListener("click", () => {
  sfx.tap(); puzzle.restart();
});

/* ── settings (parent corner) ────────────────────────────────────── */

$("#tgl-sound").addEventListener("change", (e) => {
  progress.soundOn = e.target.checked;
  setSoundEnabled(e.target.checked);
  if (e.target.checked) sfx.pop();
});
$("#btn-settings-close").addEventListener("click", () =>
  $("#ov-settings").classList.remove("show"));
$("#ov-settings").addEventListener("click", (e) => {
  if (e.target.id === "ov-settings") $("#ov-settings").classList.remove("show");
});

// hold-to-reset: press and keep holding for 1.5s
let resetTimer = null;
const resetBtn = $("#btn-reset");
const armReset = () => {
  resetBtn.classList.add("arming");
  resetTimer = setTimeout(() => {
    progress.reset();
    resetBtn.classList.remove("arming");
    $("#ov-settings").classList.remove("show");
    sfx.wrong();
    show("garden");
  }, 1500);
};
const disarmReset = () => {
  clearTimeout(resetTimer);
  resetBtn.classList.remove("arming");
};
resetBtn.addEventListener("pointerdown", armReset);
resetBtn.addEventListener("pointerup", disarmReset);
resetBtn.addEventListener("pointerleave", disarmReset);

/* ── boot ────────────────────────────────────────────────────────── */

show("title");
