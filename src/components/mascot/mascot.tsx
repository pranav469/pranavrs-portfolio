"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useContactDialog } from "@/components/providers/contact-dialog";
import { mascotName, tourSteps } from "@/content/tour";
import { gsap } from "@/lib/gsap";
import { whenPreloaderDone } from "@/lib/preloader";
import { scrollToHash } from "@/lib/scroll";
import { Fox, type FoxMood } from "./fox";
import { FoxParticle, type Particle } from "./fox-particles";
import { useFoxMotion } from "./use-fox-motion";

const DISMISSED_KEY = "fox-dismissed";
const SLEEP_AFTER = 30_000;
const HOLD_TO_PET = 650;
const DRAG_THRESHOLD = 4;
const TOP_MARGIN = 72; // keep clear of the floating navbar

type Mode = "idle" | "invite" | "tour";
type Pt = { x: number; y: number };

const btn =
  "rounded-full px-4 py-2 text-[13px] font-semibold transition-colors";

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isSmall = () => window.innerWidth < 640;
const foxSize = () => (isSmall() ? 88 : 104);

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
  const [mood, setMoodState] = useState<FoxMood>("idle");
  const [place, setPlace] = useState({ right: true, below: false });
  const [particles, setParticles] = useState<Particle[]>([]);

  const wrapper = useRef<HTMLDivElement>(null);
  const sprite = useRef<HTMLDivElement>(null);
  const pos = useRef<Pt>({ x: 0, y: 0 });
  const tween = useRef<gsap.core.Tween | null>(null);
  const modeRef = useRef<Mode>("idle");
  const moodRef = useRef<FoxMood>("idle");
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
      moodRef.current === "idle" && modeRef.current !== "tour" && !busy.current,
  );
  const motion = useFoxMotion(sprite, canPlay);

  const setMood = useCallback((m: FoxMood) => {
    moodRef.current = m;
    setMoodState(m);
  }, []);

  const flash = useCallback(
    (m: FoxMood, ms: number) => {
      window.clearTimeout(moodTimer.current);
      setMood(m);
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
    if (!sprite.current || Math.abs(dx) < 6) return;
    const flip = dx >= 0 ? 1 : -1;
    sprite.current.dataset.flip = String(flip);
    gsap.to(sprite.current, { scaleX: flip, duration: 0.25 });
  }, []);

  /** Tweens the fox to `to`, then calls `done`. Jumps there under reduced motion. */
  const moveTo = useCallback(
    (to: Pt, done?: () => void, ease = "power2.inOut") => {
      tween.current?.kill();
      const from = { ...pos.current };
      const dist = Math.hypot(to.x - from.x, to.y - from.y);
      if (reducedMotion() || dist < 2) {
        setPos(to);
        refreshPlace();
        done?.();
        return;
      }
      faceTo(to.x - from.x);
      busy.current = true;
      const o = { ...from };
      tween.current = gsap.to(o, {
        x: to.x,
        y: to.y,
        duration: Math.min(1.5, 0.6 + dist / 1400),
        ease,
        onUpdate: () => setPos({ x: o.x, y: o.y }),
        onComplete: () => {
          busy.current = false;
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
      if (moodRef.current === "sleep") setMood("idle");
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
  }, [setMood]);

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
  }, [changeMode, motion, refreshPlace]);

  useEffect(
    () => () => {
      tween.current?.kill();
      window.clearTimeout(moodTimer.current);
      window.clearTimeout(drag.current.hold);
    },
    [],
  );

  const goHome = useCallback(() => {
    if (isSmall()) return;
    moveTo(homePt());
  }, [moveTo]);

  const close = useCallback(() => {
    token.current++;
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
      window.clearTimeout(d.hold);
      tween.current?.kill();
      busy.current = true;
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
      flash("happy", 1600);
      moveTo(target, () => motion.current.land(), "power3.out");
    } else if (d.held) {
      suppressClick.current = true;
      window.setTimeout(() => (suppressClick.current = false), 60);
    }
  };

  const onClick = () => {
    if (suppressClick.current) return;
    if (moodRef.current === "sleep") setMood("idle");
    if (mode === "tour") close();
    else start();
  };

  const last = step === tourSteps.length - 1;
  const showBubble = mode === "invite" || (mode === "tour" && arrived);

  return (
    <div
      ref={wrapper}
      className="invisible fixed top-0 left-0 z-[39] h-[88px] w-[88px] sm:h-[104px] sm:w-[104px]"
    >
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
        <div ref={sprite} data-flip="1" className="h-full w-full">
          <Fox mood={mood} />
        </div>
        {particles.map((p) => (
          <FoxParticle key={p.id} particle={p} onDone={dropParticle} />
        ))}
      </button>
    </div>
  );
}
