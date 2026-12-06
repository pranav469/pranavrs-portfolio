const KEY = "hero-sound";

let ctx: AudioContext | null = null;
let unlockInstalled = false;

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function isMuted(): boolean {
  try {
    return localStorage.getItem(KEY) === "off";
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean) {
  try {
    localStorage.setItem(KEY, muted ? "off" : "on");
  } catch {
    /* private mode: the choice just lasts this page */
  }
}

type Listener = () => void;
const listeners = new Set<Listener>();
let unlocked = false;
let lockedHint = 0; // bumps each time a sound was wanted while audio was still locked
const emit = () => listeners.forEach((l) => l());

/** Subscribe to audio state changes (unlocked, or a sound was blocked). Returns an unsubscribe. */
export function subscribeAudio(l: Listener) {
  listeners.add(l);
  return () => void listeners.delete(l);
}
export const isAudioUnlocked = () => unlocked;
export const lockedHintCount = () => lockedHint;

/**
 * Browsers only allow sound after the visitor has clicked, tapped or pressed a key, so the audio
 * context is created on the first such gesture. Hover before that is silent (and says so, see
 * `lockedHintCount`). Install this as early as possible so no early click is missed.
 */
export function installAudioUnlock() {
  if (unlockInstalled || typeof window === "undefined") return;
  unlockInstalled = true;
  const events = ["pointerdown", "pointerup", "click", "keydown", "touchend"];
  const unlock = () => {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return;
    ctx ??= new Ctor();
    void ctx.resume().then(() => {
      if (ctx?.state !== "running") return;
      unlocked = true;
      events.forEach((e) => window.removeEventListener(e, unlock, true));
      emit();
    });
  };
  events.forEach((e) => window.addEventListener(e, unlock, true));
}

/** A short "thwip": a filtered noise burst sweeping upward plus a quick rising blip. Quiet. */
export function playThwip() {
  if (isMuted() || reduced()) return;
  if (!ctx || ctx.state !== "running") {
    lockedHint++;
    emit();
    return;
  }
  const t = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.value = 0.12;
  master.connect(ctx.destination);

  const len = Math.floor(ctx.sampleRate * 0.16);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buf;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 3;
  band.frequency.setValueAtTime(1800, t);
  band.frequency.exponentialRampToValueAtTime(4500, t + 0.12);
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.0001, t);
  ng.gain.exponentialRampToValueAtTime(1, t + 0.02);
  ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
  noise.connect(band).connect(ng).connect(master);
  noise.start(t);
  noise.stop(t + 0.16);

  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(600, t);
  osc.frequency.exponentialRampToValueAtTime(1400, t + 0.1);
  const og = ctx.createGain();
  og.gain.setValueAtTime(0.0001, t);
  og.gain.exponentialRampToValueAtTime(0.25, t + 0.015);
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
  osc.connect(og).connect(master);
  osc.start(t);
  osc.stop(t + 0.12);
}

/** True when a quiet "ambient" effect may play. Never raises the click-to-enable tip. */
function ambientReady() {
  return !!ctx && ctx.state === "running" && !isMuted() && !reduced();
}

function noiseBurst(
  dur: number,
  filter: BiquadFilterType,
  f0: number,
  f1: number,
  peak: number,
) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + dur * 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t);
  src.stop(t + dur);
}

/** A little gulp with some fizz. */
export function playSip() {
  if (!ambientReady()) return;
  noiseBurst(0.12, "lowpass", 900, 400, 0.07);
  noiseBurst(0.1, "highpass", 5000, 7000, 0.015);
}

/** A satisfied "ahh" after the drink. */
export function playAhh() {
  if (!ambientReady() || !ctx) return;
  noiseBurst(0.45, "bandpass", 1200, 500, 0.08);
}

/** A small, cheeky burp. */
export function playBurp() {
  if (!ambientReady() || !ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(110, t);
  osc.frequency.exponentialRampToValueAtTime(55, t + 0.3);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 28;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 18;
  lfo.connect(lfoGain).connect(osc.frequency);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 420;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.1, t + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  osc.connect(lp).connect(g).connect(ctx.destination);
  osc.start(t);
  lfo.start(t);
  osc.stop(t + 0.34);
  lfo.stop(t + 0.34);
}
