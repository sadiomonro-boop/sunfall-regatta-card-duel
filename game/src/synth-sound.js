// Synthesized sound: every effect is an oscillator, so the game ships
// zero audio files. A bright marimba-ish palette fits the sunny regatta,
// with a low boss sting when SOLENNE changes phase.

let audioCtx = null;
let muted = false;

export function ensureAudio() {
  if (!audioCtx && typeof window !== 'undefined' && window.AudioContext) {
    audioCtx = new window.AudioContext();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, start, dur, type = 'triangle', gain = 0.16, slideTo = null) {
  if (!audioCtx || muted) return;
  const t0 = audioCtx.currentTime + start;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(audioCtx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  deal() { tone(520, 0, 0.09, 'triangle', 0.08, 880); },
  flip() { tone(740, 0, 0.07, 'sine', 0.1, 1180); },
  play() { tone(392, 0, 0.12); tone(587, 0.06, 0.14); },
  combo(level = 2) { [523, 659, 784, 1047].slice(0, 2 + level).forEach((f, i) => tone(f, i * 0.07, 0.22, 'triangle', 0.15)); },
  hit() { tone(180, 0, 0.2, 'sawtooth', 0.12, 70); tone(90, 0, 0.26, 'sine', 0.2, 45); },
  heal() { tone(659, 0, 0.18, 'sine', 0.12); tone(880, 0.1, 0.24, 'sine', 0.12); },
  shield() { tone(330, 0, 0.16, 'square', 0.06); tone(495, 0.05, 0.18, 'square', 0.05); },
  gust() { tone(900, 0, 0.3, 'sine', 0.1, 300); },
  draft() { [440, 554, 659].forEach((f, i) => tone(f, i * 0.09, 0.2)); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.4, 'triangle', 0.16)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.4, 'sine', 0.14)); },
  turn() { tone(587, 0, 0.1); tone(880, 0.08, 0.14); },
  blast() { tone(1047, 0, 0.3, 'triangle', 0.18, 2093); tone(1568, 0.08, 0.34, 'sine', 0.16); },
  boss() { tone(196, 0, 0.5, 'sawtooth', 0.1); tone(147, 0.22, 0.6, 'sawtooth', 0.1); },
};
