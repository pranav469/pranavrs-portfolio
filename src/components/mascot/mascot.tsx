"use client";

import { X } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useContactDialog } from "@/components/providers/contact-dialog";
import {
  ahhLines,
  burpLines,
  emptyLines,
  idleJokes,
  makePicker,
  wakeLines,
} from "@/content/quips";
import { mascotName, tourSteps } from "@/content/tour";
import { gsap } from "@/lib/gsap";
import { whenPreloaderDone } from "@/lib/preloader";
import { scrollToHash } from "@/lib/scroll";
import { FoxParticle, type Particle } from "./fox-particles";
import { createSpiderControl, type SpiderControl } from "./spider-3d";
import { Spider2D, type HeroMood } from "./spider-2d";
import { playAhh, playBurp, playSip, playThwip } from "@/lib/sfx";
import { SoundToggle } from "./sound-toggle";
import { createWebLineApi, WebLine, type WebLineApi } from "./web-line";

// The 3D scene (three.js) is only downloaded when the mascot actually renders it.
const Spider3D = dynamic(() => import("./spider-3d"), { ssr: false });

const DISMISSED_KEY = "hero-dismissed";
const SLEEP_AFTER = 30_000;
const HOLD_TO_PET = 650;
const TINGLE_COOLDOWN = 8000;
const CAN_PX = 4000; // scrolled distance that empties one can
const DWELL_MS = 1800; // how long the pointer must rest on Webby before he reacts
const DRAG_THRESHOLD = 4;
const TOP_MARGIN = 72; // keep clear of the floating navbar

type Mode = "idle" | "invite" | "tour";
type Pt = { x: number; y: number };

const btn =
  "rounded-full px-4 py-2 text-[13px] font-semibold transition-colors";

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isSmall = () => window.innerWidth < 640;
const foxSize = () => (isSmall() ? 100 : 124);

/** Hanging asleep needs room and motion: desktop widths, no reduced motion. */
function canHang() {
  return !isSmall() && !reducedMotion();
}

/** 3D needs WebGL and a machine that can afford it; otherwise the flat SVG hero is used. */
function canUse3D() {
  try {
    const c = document.createElement("canvas");
    const ok = !!(c.getContext("webgl2") || c.getContext("webgl"));
    const weak = (navigator.hardwareConcurrency ?? 4) <= 2;
    return ok && !weak;
  } catch {
    return false;
  }
}

/** Keeps the fox fully on screen and below the navbar. */
function clampPt(p: Pt): Pt {
  const s = foxSize();
  return {
    x: Math.min(Math.max(p.x, 8), window.innerWidth - s - 8),
    y: Math.min(Math.max(p.y, TOP_MARGIN), window.innerHeight - s - 8),
  };
}

function homePt(): Pt {
  const s = foxSize();
  const m = isSmall() ? 12 : 22;
  return { x: window.innerWidth - s - m, y: window.innerHeight - s - m };
}

/** Where the fox waits on a tour stop: alternates bottom corners so the bubble stays off the headings. */
function stopPt(i: number): Pt {
  const s = foxSize();
  if (i === 0 || i === tourSteps.length - 1) return homePt();
  const m = 22;
  const x = i % 2 === 1 ? m : window.innerWidth - s - m;
  return clampPt({ x, y: window.innerHeight - s - m });
}

/**
 * Floating guide. The fox idles (swinging tail, blinking, eyes on the cursor), naps when ignored,
 * can be dragged and thrown, and on the tour scrolls section by section and moves beside each one.
 */
export function Mascot() {
  const { open: openContact } = useContactDialog();
  const [mode, setMode] = useState<Mode>("idle");
  const [step, setStep] = useState(0);
  const [arrived, setArrived] = useState(false);
  const [mood, setMoodState] = useState<HeroMood>("idle");
  const [place, setPlace] = useState({ right: true, below: false });
  const [particles, setParticles] = useState<Particle[]>([]);
  const [use3d, setUse3d] = useState(canUse3D);
  const control = useRef<SpiderControl>(createSpiderControl());
  const use3dRef = useRef(use3d);
  useEffect(() => {
    use3dRef.current = use3d;
  }, [use3d]);

  const wrapper = useRef<HTMLDivElement>(null);
  const sprite = useRef<HTMLDivElement>(null);
  const pos = useRef<Pt>({ x: 0, y: 0 });
  const tween = useRef<gsap.core.Tween | null>(null);
  const modeRef = useRef<Mode>("idle");
  const moodRef = useRef<HeroMood>("idle");
  const busy = useRef(false); // flying or being dragged
  const token = useRef(0);
  const sleepTimer = useRef(0);
  const moodTimer = useRef(0);
  const pid = useRef(0);
  const drag = useRef({
    down: false,
    active: false,
    sx: 0,
    sy: 0,
    ox: 0,
    oy: 0,
    lx: 0,
    ly: 0,
    lt: 0,
    vx: 0,
    vy: 0,
    hold: 0,
    held: false,
  });
  const suppressClick = useRef(false);

  const canPlay = useRef(
    () =>
      moodRef.current === "idle" &&
      modeRef.current !== "tour" &&
      !busy.current &&
      !control.current.drinking,
  );
  const motion = useRef({
    play: (t: Parameters<SpiderControl["trick"]>[0]) =>
      control.current.trick(t),
    jump: () => control.current.trick("jump"),
    land: () => control.current.trick("land"),
  });
  const web = useRef<WebLineApi>(createWebLineApi());
  const escapeTok = useRef(-1);
  const lastEscape = useRef(0);
  const parked = useRef(false); // sitting at the far edge after a hover swing
  const dwell = useRef(0);
  const firstCue = useRef(true);
  const pointerSpeed = useRef({ x: 0, y: 0, t: 0, v: 0, d: 0 });
  const [quip, setQuip] = useState<{
    id: number;
    text: string;
    live: boolean;
  } | null>(null);
  const [alertKey, setAlertKey] = useState(0);
  const [drinking, setDrinking] = useState(false);
  const stopDrink = useRef<() => void>(() => {});
  const quipTimer = useRef(0);
  const quipId = useRef(0);
  const quipOpen = useRef(false);
  const lastInput = useRef(0);
  const lastTingle = useRef(0);
  const wakePick = useRef(makePicker(wakeLines));
  const ahhPick = useRef(makePicker(ahhLines));
  const burpPick = useRef(makePicker(burpLines));
  const emptyPick = useRef(makePicker(emptyLines));
  const jokePick = useRef(makePicker(idleJokes));

  useEffect(() => {
    control.current.canPlay = canPlay.current;
  }, []);

  const setMood = useCallback((m: HeroMood) => {
    moodRef.current = m;
    control.current.mood = m;
    control.current.hang = m === "sleep" && canHang();
    setMoodState(m);
  }, []);

  /** Small speech bubble for jokes and the wake-up line. The tour and invite bubbles take priority. */
  const say = useCallback((text: string, ms = 3200, live = false) => {
    if (modeRef.current !== "idle") return;
    window.clearTimeout(quipTimer.current);
    quipOpen.current = true;
    setQuip({ id: ++quipId.current, text, live });
    quipTimer.current = window.setTimeout(() => {
      quipOpen.current = false;
      setQuip(null);
    }, ms);
  }, []);

  /** Hanging asleep: a thread from the top of the screen down to his feet. */
  const hangThread = useCallback(() => {
    const s = foxSize();
    web.current.show(
      pos.current.x + s / 2,
      -24,
      pos.current.x + s / 2,
      pos.current.y + s * 0.12,
    );
  }, []);

  /** Woken up: scramble upright, blush with panic, deny everything. */
  const wake = useCallback(() => {
    web.current.hide();
    window.clearTimeout(moodTimer.current);
    setMood("anxious");
    control.current.trick("land");
    moodTimer.current = window.setTimeout(() => {
      if (moodRef.current === "anxious") setMood("idle");
    }, 2600);
    say(wakePick.current(), 3000, true);
  }, [say, setMood]);

  const flash = useCallback(
    (m: HeroMood, ms: number) => {
      window.clearTimeout(moodTimer.current);
      setMood(m);
      if (m === "happy" || m === "love") control.current.trick("hop");
      moodTimer.current = window.setTimeout(() => {
        if (moodRef.current === m) setMood("idle");
      }, ms);
    },
    [setMood],
  );

  const changeMode = useCallback((m: Mode) => {
    modeRef.current = m;
    setMode(m);
  }, []);

  const burst = useCallback((kind: Particle["kind"], n: number) => {
    const added = Array.from({ length: n }, (_, i) => ({
      id: ++pid.current,
      kind,
      dx: (i - (n - 1) / 2) * 16 + (Math.random() - 0.5) * 10,
    }));
    setParticles((p) => [...p, ...added]);
  }, []);

  const dropParticle = useCallback(
    (id: number) => setParticles((p) => p.filter((x) => x.id !== id)),
    [],
  );

  const refreshPlace = useCallback(() => {
    const s = foxSize();
    setPlace({
      right: pos.current.x + s / 2 > window.innerWidth / 2,
      below: pos.current.y < 260,
    });
  }, []);

  const setPos = useCallback((p: Pt) => {
    pos.current = p;
    if (wrapper.current) gsap.set(wrapper.current, { x: p.x, y: p.y });
  }, []);

  const faceTo = useCallback((dx: number) => {
    if (Math.abs(dx) < 6) return;
    control.current.heading = dx >= 0 ? 1 : -1;
    if (!sprite.current) return;
    const flip = dx >= 0 ? 1 : -1;
    gsap.to(sprite.current, {
      scaleX: use3dRef.current ? 1 : flip,
      duration: 0.25,
    });
  }, []);

  /**
   * Moves the hero to `to`, then calls `done`. Long hops are web swings: an arc under a thread
   * anchored above the path. Short ones are walks. Reduced motion jumps straight there.
   */
  const moveTo = useCallback(
    (to: Pt, done?: () => void, ease = "power2.inOut", forceSwing = false) => {
      tween.current?.kill();
      const from = { ...pos.current };
      const dist = Math.hypot(to.x - from.x, to.y - from.y);
      if (reducedMotion() || dist < 2) {
        setPos(to);
        refreshPlace();
        done?.();
        return;
      }
      stopDrink.current();
      faceTo(to.x - from.x);
      const swing = forceSwing || dist > 350;
      control.current.gait = swing ? "swing" : "walk";
      busy.current = true;
      const s = foxSize();
      const dir = to.x >= from.x ? 1 : -1;
      const anchor = { x: (from.x + to.x) / 2 + s / 2 + dir * 40, y: -24 };
      const arcH = swing ? Math.min(160, 0.25 * dist) : 0;
      const o = { p: 0 };
      tween.current = gsap.to(o, {
        p: 1,
        duration: Math.min(1.5, 0.6 + dist / 1400),
        ease,
        onUpdate: () => {
          const x = from.x + (to.x - from.x) * o.p;
          const y =
            from.y + (to.y - from.y) * o.p - Math.sin(Math.PI * o.p) * arcH;
          setPos({ x, y });
          if (swing)
            web.current.show(
              anchor.x,
              anchor.y,
              x + s * (dir > 0 ? 0.8 : 0.2),
              y + s * 0.4,
            );
        },
        onComplete: () => {
          busy.current = false;
          control.current.gait = "idle";
          control.current.heading = 0;
          web.current.hide();
          setPos(to);
          refreshPlace();
          done?.();
        },
      });
    },
    [faceTo, refreshPlace, setPos],
  );

  // Place the fox and keep it on screen across resizes.
  useEffect(() => {
    setPos(homePt());
    refreshPlace();
    if (wrapper.current) gsap.set(wrapper.current, { autoAlpha: 1 });
    const onResize = () => {
      setPos(clampPt(pos.current));
      refreshPlace();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [setPos, refreshPlace]);

  // Doze off after 30 s without input; any input wakes the fox.
  useEffect(() => {
    const arm = () => {
      window.clearTimeout(sleepTimer.current);
      sleepTimer.current = window.setTimeout(() => {
        if (moodRef.current === "idle" && modeRef.current !== "tour")
          setMood("sleep");
      }, SLEEP_AFTER);
    };
    const onInput = () => {
      lastInput.current = performance.now();
      if (moodRef.current === "sleep") wake();
      arm();
    };
    arm();
    window.addEventListener("pointermove", onInput, { passive: true });
    window.addEventListener("scroll", onInput, { passive: true });
    window.addEventListener("keydown", onInput);
    return () => {
      window.clearTimeout(sleepTimer.current);
      window.removeEventListener("pointermove", onInput);
      window.removeEventListener("scroll", onInput);
      window.removeEventListener("keydown", onInput);
    };
  }, [setMood, wake]);

  // Hang from a web while asleep; the thread follows resizes.
  useEffect(() => {
    if (mood !== "sleep" || !canHang()) return;
    const api = web.current;
    hangThread();
    window.addEventListener("resize", hangThread);
    return () => {
      window.removeEventListener("resize", hangThread);
      api.hide();
    };
  }, [mood, hangThread]);

  // Offer the tour a few seconds after the preloader, unless dismissed this session.
  useEffect(() => {
    if (sessionStorage.getItem(DISMISSED_KEY) === "1") return;
    let timer: number | undefined;
    const stop = whenPreloaderDone(() => {
      timer = window.setTimeout(() => {
        if (modeRef.current !== "idle") return;
        changeMode("invite");
        refreshPlace();
        motion.current.play("wave");
      }, 3500);
    });
    return () => {
      stop();
      window.clearTimeout(timer);
    };
  }, [changeMode, refreshPlace]);

  useEffect(
    () => () => {
      tween.current?.kill();
      window.clearTimeout(moodTimer.current);
      window.clearTimeout(drag.current.hold);
      window.clearTimeout(dwell.current);
      window.clearTimeout(quipTimer.current);
    },
    [],
  );

  /** Hover: shoot a web to the nearest side edge, swing there, cling a moment, swing home. */
  const webEscape = () => {
    if (
      modeRef.current !== "idle" ||
      busy.current ||
      drag.current.down ||
      escapeTok.current === token.current ||
      isSmall() ||
      !window.matchMedia("(hover: hover)").matches
    )
      return;
    const now = performance.now();
    if (now - lastEscape.current < 6000) return;
    if (moodRef.current === "sleep") wake();
    control.current.trick("shoot");
    if (reducedMotion()) return;
    // The first dwell is only a hint (arm flick), so nobody loses the guide on first contact.
    if (firstCue.current) {
      firstCue.current = false;
      return;
    }
    lastEscape.current = now;

    const mine = ++token.current;
    escapeTok.current = mine;
    busy.current = true;
    const s = foxSize();
    let target: Pt;
    if (parked.current) {
      target = homePt(); // back where he started
    } else {
      const edgeL = 8;
      const edgeR = window.innerWidth - s - 8;
      // Nearest edge, unless he is already standing at it: then the far one, so there is a swing to see.
      let x = pos.current.x + s / 2 < window.innerWidth / 2 ? edgeL : edgeR;
      if (Math.abs(x - pos.current.x) < 160) x = x === edgeL ? edgeR : edgeL;
      target = clampPt({ x, y: pos.current.y });
    }
    const goingHome = parked.current;
    const alive = () => token.current === mine;

    window.setTimeout(() => {
      if (!alive()) return;
      playThwip();
      moveTo(
        target,
        () => {
          // He stays where he lands until the pointer rests on him again.
          parked.current = !goingHome;
          escapeTok.current = -1;
          motion.current.land();
        },
        "power2.inOut",
        true,
      );
    }, 350);
  };

  // Pointer speed, so a quick pass over Webby (heading for a click) is not treated as a hover.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const m = pointerSpeed.current;
      const dt = Math.max(1, e.timeStamp - m.t);
      m.v = Math.hypot(e.clientX - m.x, e.clientY - m.y) / dt;
      m.x = e.clientX;
      m.y = e.clientY;
      m.t = e.timeStamp;

      // Spider-sense: a fast pointer rushing toward him makes him flinch and dodge (visual only).
      const s = foxSize();
      const cx = pos.current.x + s / 2;
      const cy = pos.current.y + s / 2;
      const d = Math.hypot(e.clientX - cx, e.clientY - cy);
      const closing = d < m.d - 6;
      m.d = d;
      const now = performance.now();
      if (
        m.v > 2.0 &&
        closing &&
        d > 70 &&
        d < 240 &&
        modeRef.current === "idle" &&
        moodRef.current === "idle" &&
        !busy.current &&
        !drag.current.down &&
        !isSmall() &&
        !reducedMotion() &&
        now - lastTingle.current > TINGLE_COOLDOWN
      ) {
        lastTingle.current = now;
        // Away from the pointer, but never out toward a screen edge.
        const nearRight = pos.current.x > window.innerWidth - s - 90;
        const nearLeft = pos.current.x < 90;
        control.current.dodge = nearRight
          ? -1
          : nearLeft
            ? 1
            : e.clientX >= cx
              ? -1
              : 1;
        control.current.trick("tingle");
        setAlertKey((k) => k + 1);
        window.setTimeout(() => setAlertKey(0), 700);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Sips a cola while the page scrolls; the can empties with distance, then gets crushed.
  useEffect(() => {
    const d = {
      active: false,
      since: 0,
      lastEvt: 0,
      started: 0,
      lastY: window.scrollY,
      level: 1,
      cooldown: 0,
      stopTimer: 0,
      sipTimer: 0,
    };
    const ctl = control.current;
    const end = () => {
      d.active = false;
      ctl.drinking = false;
      window.clearTimeout(d.stopTimer);
      window.clearInterval(d.sipTimer);
      setDrinking(false);
    };
    stopDrink.current = () => {
      if (d.active) end();
    };
    const finish = () => {
      if (!d.active) return;
      const drank = performance.now() - d.started;
      end();
      if (drank < 1500 || modeRef.current !== "idle") return;
      if (Math.random() < 0.2) {
        playBurp();
        say(burpPick.current(), 2800);
      } else {
        playAhh();
        say(ahhPick.current(), 2800);
      }
    };
    const onScroll = () => {
      const now = performance.now();
      const dy = Math.abs(window.scrollY - d.lastY);
      d.lastY = window.scrollY;
      const ok =
        modeRef.current === "idle" &&
        moodRef.current === "idle" &&
        !busy.current &&
        !drag.current.down &&
        !reducedMotion() &&
        now > d.cooldown;
      if (!ok) {
        if (d.active) end();
        return;
      }
      if (now - d.lastEvt > 300) d.since = now;
      d.lastEvt = now;
      if (!d.active) {
        if (now - d.since < 150) return;
        d.active = true;
        d.started = now;
        ctl.drinking = true;
        ctl.canLevel = d.level;
        setDrinking(true);
        playSip();
        d.sipTimer = window.setInterval(playSip, 450);
      }
      d.level -= dy / CAN_PX;
      ctl.canLevel = Math.max(0, d.level);
      window.clearTimeout(d.stopTimer);
      if (d.level <= 0) {
        end();
        ctl.trick("crush");
        say(emptyPick.current(), 3000);
        d.cooldown = now + 10_000;
        d.level = 1;
        ctl.canLevel = 1;
        return;
      }
      d.stopTimer = window.setTimeout(
        finish,
        Math.max(700, 1000 - (now - d.started)),
      );
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      end();
      stopDrink.current = () => {};
    };
  }, [say]);

  // Anything other than being idle ends the drink.
  useEffect(() => {
    if (mode !== "idle" || mood !== "idle") stopDrink.current();
  }, [mode, mood]);

  // Now and then he cracks a dev joke, but only if someone is around to hear it.
  useEffect(() => {
    let timer = 0;
    const loop = () => {
      timer = window.setTimeout(
        () => {
          const active = performance.now() - lastInput.current < 20_000;
          if (
            active &&
            !document.hidden &&
            modeRef.current === "idle" &&
            moodRef.current === "idle" &&
            !busy.current &&
            !drag.current.down &&
            !quipOpen.current
          ) {
            say(jokePick.current(), 3600);
            control.current.trick("hop");
          }
          loop();
        },
        50_000 + Math.random() * 40_000,
      );
    };
    loop();
    return () => window.clearTimeout(timer);
  }, [say]);

  const cancelDwell = () => window.clearTimeout(dwell.current);
  /** Hover only counts after a short rest on Webby, and never when the pointer is just passing. */
  const onEnter = () => {
    cancelDwell();
    if (pointerSpeed.current.v > 1.2) return;
    dwell.current = window.setTimeout(webEscape, DWELL_MS);
  };

  const goHome = useCallback(() => {
    if (isSmall()) return;
    moveTo(homePt());
  }, [moveTo]);

  const close = useCallback(() => {
    token.current++;
    parked.current = false;
    changeMode("idle");
    setArrived(false);
    sessionStorage.setItem(DISMISSED_KEY, "1");
    goHome();
  }, [changeMode, goHome]);

  // Escape ends the tour or dismisses the invite.
  useEffect(() => {
    if (mode === "idle") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, close]);

  const go = (i: number) => {
    const mine = ++token.current;
    parked.current = false;
    setStep(i);
    setArrived(false);
    motion.current.jump();

    const arrive = () => {
      if (token.current !== mine) return;
      setArrived(true);
      motion.current.land();
      if (i === tourSteps.length - 1) {
        flash("happy", 3000);
        burst("star", 4);
        window.setTimeout(() => burst("heart", 3), 350);
      }
    };
    const fly = () => {
      if (token.current !== mine) return;
      if (isSmall()) arrive();
      else moveTo(stopPt(i), arrive);
    };
    scrollToHash(`#${tourSteps[i].id}`, fly);
  };

  const start = () => {
    changeMode("tour");
    flash("happy", 1500);
    go(0);
  };

  // Drag and throw, with a hold-to-pet gesture. A click only counts if the pointer did not drag.
  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    cancelDwell();
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const d = drag.current;
    Object.assign(d, {
      down: true,
      active: false,
      held: false,
      sx: e.clientX,
      sy: e.clientY,
      ox: pos.current.x,
      oy: pos.current.y,
      lx: e.clientX,
      ly: e.clientY,
      lt: performance.now(),
      vx: 0,
      vy: 0,
    });
    window.clearTimeout(d.hold);
    d.hold = window.setTimeout(() => {
      if (!d.down || d.active) return;
      d.held = true;
      flash("love", 2400);
      burst("heart", 4);
    }, HOLD_TO_PET);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d.down) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.active) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      d.active = true;
      token.current++; // cancels a pending web escape
      stopDrink.current();
      parked.current = false;
      window.clearTimeout(d.hold);
      tween.current?.kill();
      busy.current = true;
      control.current.gait = "idle";
      control.current.heading = 0;
      control.current.held = true;
      setMood("happy");
    }
    const now = performance.now();
    const dt = Math.max(1, now - d.lt);
    d.vx = 0.6 * ((e.clientX - d.lx) / dt) * 16 + 0.4 * d.vx;
    d.vy = 0.6 * ((e.clientY - d.ly) / dt) * 16 + 0.4 * d.vy;
    d.lx = e.clientX;
    d.ly = e.clientY;
    d.lt = now;
    setPos(clampPt({ x: d.ox + dx, y: d.oy + dy }));
  };

  const endPointer = () => {
    const d = drag.current;
    if (!d.down) return;
    d.down = false;
    window.clearTimeout(d.hold);
    if (d.active) {
      suppressClick.current = true;
      window.setTimeout(() => (suppressClick.current = false), 60);
      d.active = false;
      const target = clampPt({
        x: pos.current.x + 9 * d.vx,
        y: pos.current.y + 9 * d.vy,
      });
      busy.current = false;
      control.current.held = false;
      flash("happy", 1600);
      moveTo(target, () => motion.current.land(), "power3.out");
    } else if (d.held) {
      suppressClick.current = true;
      window.setTimeout(() => (suppressClick.current = false), 60);
    }
  };

  const onClick = () => {
    if (suppressClick.current) return;
    if (moodRef.current === "sleep") wake();
    if (mode === "tour") close();
    else start();
  };

  const last = step === tourSteps.length - 1;
  const showBubble = mode === "invite" || (mode === "tour" && arrived);

  return (
    <>
      <WebLine api={web} />
      <SoundToggle />
      <div
        ref={wrapper}
        className="invisible fixed top-0 left-0 z-[39] h-[100px] w-[100px] sm:h-[124px] sm:w-[124px]"
      >
        {quip && mode === "idle" && (
          <div
            key={quip.id}
            role={quip.live ? "status" : undefined}
            aria-hidden={quip.live ? undefined : true}
            className={`fox-bubble pointer-events-none absolute w-max max-w-[min(260px,calc(100vw-2rem))] rounded-2xl border border-rule bg-surface px-3.5 py-2 text-[13px] leading-snug font-medium shadow-[0_14px_36px_-12px_rgb(0_0_0/0.4)] ${
              place.below ? "top-full mt-3" : "bottom-full mb-3"
            } ${place.right ? "right-0" : "left-0"}`}
          >
            {quip.text}
            <span
              aria-hidden
              className={`absolute h-3 w-3 rotate-45 border-surface bg-surface ${
                place.below
                  ? "-top-1.5 border-t border-l border-rule"
                  : "-bottom-1.5 border-r border-b border-rule"
              } ${place.right ? "right-[46px]" : "left-[46px]"}`}
            />
          </div>
        )}
        {showBubble && (
          <div
            role="status"
            aria-live="polite"
            className={`fox-bubble absolute w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-rule bg-surface p-4 shadow-[0_20px_50px_-15px_rgb(0_0_0/0.35)] ${
              place.below ? "top-full mt-3" : "bottom-full mb-3"
            } ${place.right ? "right-0" : "left-0"}`}
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close guide"
              className="absolute top-2 right-2 grid h-7 w-7 place-items-center rounded-full text-ink-2 hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>

            {mode === "invite" ? (
              <>
                <p className="pr-6 text-[15px] leading-snug font-medium">
                  Hi, I&apos;m {mascotName}! Want a 30-second tour of
                  Pranav&apos;s work?
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={start}
                    className={`${btn} bg-brand text-on-brand hover:opacity-90`}
                  >
                    Start tour
                  </button>
                  <button
                    type="button"
                    onClick={close}
                    className={`${btn} text-ink-2 hover:text-ink`}
                  >
                    Not now
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs font-medium text-ink-2 tabular-nums">
                  {step + 1} / {tourSteps.length}
                </p>
                <p className="mt-1 pr-6 text-[15px] leading-snug font-medium">
                  {tourSteps[step].text}
                </p>
                <div className="mt-4 flex items-center gap-2">
                  {step > 0 && (
                    <button
                      type="button"
                      onClick={() => go(step - 1)}
                      className={`${btn} border border-rule hover:border-ink`}
                    >
                      Back
                    </button>
                  )}
                  {last ? (
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        openContact();
                      }}
                      className={`${btn} bg-brand text-on-brand hover:opacity-90`}
                    >
                      Say hi
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => go(step + 1)}
                      className={`${btn} bg-ink text-canvas hover:opacity-90`}
                    >
                      Next
                    </button>
                  )}
                </div>
              </>
            )}
            <span
              aria-hidden
              className={`absolute h-3 w-3 rotate-45 border-surface bg-surface ${
                place.below
                  ? "-top-1.5 border-t border-l border-rule"
                  : "-bottom-1.5 border-r border-b border-rule"
              } ${place.right ? "right-[46px]" : "left-[46px]"}`}
            />
          </div>
        )}

        <button
          type="button"
          onClick={onClick}
          onPointerEnter={onEnter}
          onPointerLeave={cancelDwell}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          aria-label={
            mode === "tour"
              ? `${mascotName}, Pranav's guide. End the tour`
              : `${mascotName}, Pranav's guide. Start a walking tour`
          }
          className="relative block h-full w-full cursor-grab touch-none rounded-2xl select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:cursor-grabbing"
        >
          <div
            ref={sprite}
            data-flip="1"
            className={`h-full w-full transition-transform duration-500 ${
              !use3d && mood === "sleep" && canHang() ? "rotate-180" : ""
            }`}
          >
            {use3d ? (
              <div className="pointer-events-none absolute -inset-x-[45%] -top-[18%] -bottom-[4%]">
                <Spider3D control={control} onError={() => setUse3d(false)} />
              </div>
            ) : (
              <Spider2D mood={mood} drinking={drinking} />
            )}
          </div>
          {use3d && mood === "sleep" && (
            <svg
              aria-hidden
              viewBox="0 0 40 40"
              className="fox-z pointer-events-none absolute -top-3 right-0 h-10 w-10"
              fill="var(--brand)"
              fontWeight="700"
            >
              <text x="6" y="34" fontSize="18">
                z
              </text>
              <text x="22" y="18" fontSize="13">
                z
              </text>
            </svg>
          )}
          {alertKey > 0 && (
            <span
              aria-hidden
              className="fox-bubble pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 text-3xl leading-none font-black text-brand"
            >
              !
            </span>
          )}
          {particles.map((p) => (
            <FoxParticle key={p.id} particle={p} onDone={dropParticle} />
          ))}
        </button>
      </div>
    </>
  );
}
