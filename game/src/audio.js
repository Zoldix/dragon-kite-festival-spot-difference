// Tiny WebAudio synth: drum thump on a find, soft buzz on a miss,
// lantern chime on a hint, festival arpeggio on a win. No audio files.

let ctx = null;
function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { return null; }
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.16, slideTo = null, delay = 0) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  find(combo = 1) {
    tone(180, 0.16, "sine", 0.28, 70);                    // drum thump
    tone(660 + combo * 60, 0.22, "triangle", 0.18);       // rising chime
    tone(990 + combo * 60, 0.3, "triangle", 0.12, null, 0.07);
  },
  miss() { tone(160, 0.22, "sawtooth", 0.07, 110); },
  hint() { tone(1180, 0.35, "sine", 0.14); tone(1560, 0.4, "sine", 0.1, null, 0.1); },
  click() { tone(520, 0.07, "triangle", 0.1); },
  win() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
      tone(f, 0.34, "triangle", 0.16, null, i * 0.13));
    tone(130, 0.5, "sine", 0.24, 65);
  },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.4, "triangle", 0.14, null, i * 0.18)); },
};
