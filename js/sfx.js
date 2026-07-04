// Tiny WebAudio synthesizer — all sounds are generated, no audio files.
// Everything is soft, short and gentle; nothing harsh for wrong moves.

let ctx = null;
let enabled = true;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setSoundEnabled(v) { enabled = v; }
export function soundEnabled() { return enabled; }

function tone({ f = 440, at = 0, d = 0.15, type = "sine", g = 0.16, to = 0 }) {
  if (!enabled) return;
  try {
    const c = ac();
    const t = c.currentTime + at;
    const o = c.createOscillator();
    const gn = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + d);
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(g, t + 0.012);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(gn).connect(c.destination);
    o.start(t);
    o.stop(t + d + 0.05);
  } catch { /* audio unavailable — game plays silently */ }
}

function arp(freqs, { gap = 0.09, d = 0.18, type = "triangle", g = 0.14 } = {}) {
  freqs.forEach((f, i) => tone({ f, at: i * gap, d, type, g }));
}

const C5 = 523.25, D5 = 587.33, E5 = 659.25, G5 = 783.99, A5 = 880,
  C6 = 1046.5, E6 = 1318.5, G6 = 1568;

export const sfx = {
  tap:     () => tone({ f: 620, type: "triangle", d: 0.06, g: 0.08 }),
  select:  () => arp([C5, E5], { gap: 0.05, d: 0.1, g: 0.09 }),
  move:    () => tone({ f: 240, type: "sine", d: 0.1, g: 0.18, to: 190 }),
  capture: () => { tone({ f: 300, d: 0.08, g: 0.2, to: 200 }); arp([E5, G5], { gap: 0.06, d: 0.12, g: 0.1 }); },
  wrong:   () => { tone({ f: 260, type: "sine", d: 0.18, g: 0.1, to: 210 }); tone({ f: 200, at: 0.14, d: 0.2, g: 0.08, to: 170 }); },
  good:    () => arp([C5, E5, G5], { gap: 0.07 }),
  check:   () => arp([A5, D5 * 2], { gap: 0.09, d: 0.14, g: 0.1 }),
  win:     () => arp([C5, E5, G5, C6, E6], { gap: 0.08, d: 0.25, g: 0.13 }),
  mate:    () => { arp([C5, E5, G5, C6, E6, G6], { gap: 0.09, d: 0.3, g: 0.14 });
                   arp([C6, E6, G6], { gap: 0.12, d: 0.5, type: "sine", g: 0.05 }); },
  hint:    () => arp([G5, E5], { gap: 0.1, d: 0.15, g: 0.08 }),
  reward:  () => arp([C6, E6, G6, C6 * 2], { gap: 0.06, d: 0.2, type: "sine", g: 0.08 }),
  pop:     () => tone({ f: 500, type: "triangle", d: 0.07, g: 0.12, to: 750 }),
};
