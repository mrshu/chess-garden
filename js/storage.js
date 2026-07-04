// Persistent local progress. One localStorage key, JSON payload.

import { LEVELS } from "./levels.js";

const KEY = "chess-garden-v1";

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* corrupted or unavailable — start fresh */ }
  return { solved: [], sound: true };
}

let state = load();

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode etc. */ }
}

export const progress = {
  isSolved: (id) => state.solved.includes(id),
  markSolved(id) {
    if (!state.solved.includes(id)) {
      state.solved.push(id);
      persist();
      return true; // first time solved
    }
    return false;
  },
  solvedCount: () => state.solved.length,
  solvedIds: () => [...state.solved],
  /** A level is playable if it's first or its predecessor is solved. */
  isUnlocked(id) {
    const i = LEVELS.findIndex((l) => l.id === id);
    return i === 0 || (i > 0 && state.solved.includes(LEVELS[i - 1].id));
  },
  firstUnsolved() {
    return LEVELS.find((l) => !state.solved.includes(l.id)) || LEVELS[LEVELS.length - 1];
  },
  get soundOn() { return state.sound !== false; },
  set soundOn(v) { state.sound = !!v; persist(); },
  reset() { state = { solved: [], sound: state.sound }; persist(); },
};
