// Tiny synthesized market sounds: card snaps, coin clinks, poison bubbles.
// No audio files, everything is oscillators shaped on the fly.
let ctx = null;

function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = audioContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function playCardSound(cardType) {
  if (cardType === 'Attack') { tone(220, 0.16, 'sawtooth', 0.12, 70); tone(880, 0.08, 'square', 0.05); }
  else if (cardType === 'Power') { tone(523, 0.22, 'sine', 0.14); tone(784, 0.3, 'sine', 0.12); }
  else tone(660, 0.12, 'triangle', 0.12, 990);
}

export function playCoinSound() {
  tone(1568, 0.09, 'square', 0.06);
  setTimeout(() => tone(2093, 0.14, 'square', 0.06), 70);
}

export function playHurtSound() {
  tone(160, 0.25, 'sawtooth', 0.16, 60);
}

export function playDraftSound() {
  tone(659, 0.16, 'sine', 0.13);
  setTimeout(() => tone(988, 0.24, 'sine', 0.13), 110);
}

export function playHitSound() {
  tone(180, 0.12, 'square', 0.1, 90);
  tone(1200, 0.05, 'triangle', 0.05);
}

export function playWinSound() {
  [523, 659, 784, 1047].forEach((freq, i) =>
    setTimeout(() => tone(freq, 0.32, 'triangle', 0.14), i * 130));
}

export function playLoseSound() {
  [392, 330, 262, 196].forEach((freq, i) =>
    setTimeout(() => tone(freq, 0.4, 'sine', 0.13), i * 170));
}
