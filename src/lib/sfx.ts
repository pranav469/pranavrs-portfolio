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

/**
 * Browsers only allow sound after the visitor has interacted with the page, so the audio
 * context is created on the first click, tap or key press. Hover before that is silent.
 */
export function installAudioUnlock() {
  if (unlockInstalled || typeof window === "undefined") return;
  unlockInstalled = true;
  const unlock = () => {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return;
    ctx ??= new Ctor();
    void ctx.resume();
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };
  window.addEventListener("pointerdown", unlock);
  window.addEventListener("keydown", unlock);
}

/** A short "thwip": a filtered noise burst sweeping upward plus a quick rising blip. Quiet. */
export function playThwip() {
  if (!ctx || ctx.state !== "running" || isMuted() || reduced()) return;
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
