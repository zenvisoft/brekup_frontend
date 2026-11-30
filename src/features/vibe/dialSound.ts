/**
 * Synthesised sounds for the Vibe knob (Web Audio API, no audio files).
 *
 * - playDetent(): the short mechanical "tick" of a stepped rotary encoder: a band-passed noise
 *   transient (the metal click) layered with a tiny low "body" thump, with slight random
 *   variation so fast spins don't sound like a machine gun of identical samples.
 * - playEndStop(): a duller, lower knock when the knob hits either end of its travel.
 *
 * Browsers only allow audio after a user gesture, so call unlockDialSound() from pointerdown / keydown.
 */

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let master: GainNode | null = null;
let lastDetentAt = 0;

const getCtx = (): AudioContext | null => {
  if (ctx) return ctx;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();

  // 100 ms of white noise, reused by every click.
  noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.1), ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  // Gentle compression keeps rapid spins from clipping.
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 4;
  master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(comp).connect(ctx.destination);
  return ctx;
};

export const unlockDialSound = () => {
  const c = getCtx();
  if (c && c.state === 'suspended') void c.resume();
};

const vary = (base: number, spread: number) => base * (1 + (Math.random() * 2 - 1) * spread);

/** One detent click. `intensity` 0–1 (faster spins → slightly softer, like a real encoder). */
export const playDetent = (intensity = 1) => {
  const c = getCtx();
  if (!c || !noise || !master || c.state !== 'running') return;

  // Several detents crossed in one pointer move are spread out by a few ms instead of stacking.
  const now = c.currentTime;
  const t = Math.max(now, lastDetentAt + 0.012);
  lastDetentAt = t;
  const level = 0.35 + 0.65 * Math.min(1, Math.max(0, intensity));

  // Click: short noise burst through a resonant band-pass.
  const src = c.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = vary(1, 0.08);
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = vary(3200, 0.12);
  bp.Q.value = 2.2;
  const hp = c.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 900;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.55 * level, t + 0.0008);
  g.gain.exponentialRampToValueAtTime(0.0008, t + vary(0.022, 0.15));
  src.connect(bp).connect(hp).connect(g).connect(master);
  src.start(t, Math.random() * 0.05, 0.04);

  // Body: a very short pitched thump, felt more than heard.
  const osc = c.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(vary(210, 0.06), t);
  osc.frequency.exponentialRampToValueAtTime(110, t + 0.02);
  const og = c.createGain();
  og.gain.setValueAtTime(0, t);
  og.gain.linearRampToValueAtTime(0.18 * level, t + 0.001);
  og.gain.exponentialRampToValueAtTime(0.0008, t + 0.025);
  osc.connect(og).connect(master);
  osc.start(t);
  osc.stop(t + 0.04);
};

/** Duller knock when the knob reaches the end of its travel. */
export const playEndStop = () => {
  const c = getCtx();
  if (!c || !noise || !master || c.state !== 'running') return;
  const t = Math.max(c.currentTime, lastDetentAt + 0.012);
  lastDetentAt = t;

  const osc = c.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(140, t);
  osc.frequency.exponentialRampToValueAtTime(60, t + 0.08);
  const og = c.createGain();
  og.gain.setValueAtTime(0, t);
  og.gain.linearRampToValueAtTime(0.45, t + 0.002);
  og.gain.exponentialRampToValueAtTime(0.0008, t + 0.1);
  osc.connect(og).connect(master);
  osc.start(t);
  osc.stop(t + 0.12);

  const src = c.createBufferSource();
  src.buffer = noise;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1400;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.3, t + 0.001);
  g.gain.exponentialRampToValueAtTime(0.0008, t + 0.04);
  src.connect(lp).connect(g).connect(master);
  src.start(t, 0, 0.06);
};

/** Tiny haptic tick on phones that support it. */
export const hapticTick = (ms = 4) => {
  // Browsers refuse (and log an error) before the first real tap.
  if ((navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive === false) return;
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* ignore */
  }
};
