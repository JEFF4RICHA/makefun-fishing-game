// Tiny WebAudio synth: cast whoosh, splash, bite blip, reel clicks, coin chime.
let ctx = null;
let muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function ac() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, slideTo) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, c.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
}
function noise(dur, gain, freq) {
  const c = ac(); if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination); src.start();
}
export const sfx = {
  cast() { noise(0.35, 0.12, 900); },
  splash() { noise(0.3, 0.2, 600); tone(320, 0.18, 'sine', 0.06, 140); },
  bite() { tone(880, 0.12, 'square', 0.05); setTimeout(() => tone(1174, 0.16, 'square', 0.05), 110); },
  hook() { tone(520, 0.15, 'triangle', 0.1, 900); },
  reel() { tone(1400 + Math.random() * 300, 0.03, 'square', 0.015); },
  coin() { tone(988, 0.1, 'sine', 0.08); setTimeout(() => tone(1319, 0.22, 'sine', 0.08), 90); },
  rare() { [659, 880, 1109, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.09), i * 110)); },
  escape() { tone(400, 0.4, 'sawtooth', 0.05, 120); },
  buy() { tone(740, 0.12, 'triangle', 0.08, 1100); },
};
