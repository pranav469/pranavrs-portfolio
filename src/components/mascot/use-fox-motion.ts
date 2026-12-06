"use client";

import { useRef, type RefObject } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export type Trick = "wave" | "look" | "hop" | "ears" | "stretch" | "tail";

export type FoxApi = {
  play: (trick: Trick) => void;
  /** Small hop used when the tour starts moving. */
  jump: () => void;
  /** Squash-and-settle after landing. */
  land: () => void;
};

const BODY_ORIGIN = "60 108";
const TRICKS: Trick[] = ["wave", "look", "hop", "ears", "stretch", "tail"];

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Drives the fox's idle life: bob, tail swing, antenna sway, blinking, eyes that follow the
 * cursor, and a random trick every 7 to 14 s. `canPlay` gates tricks (only when truly idle).
 * Everything is skipped under prefers-reduced-motion.
 */
export function useFoxMotion(
  root: RefObject<HTMLElement | null>,
  canPlay: RefObject<() => boolean>,
  enabled = true,
) {
  const api = useRef<FoxApi>({
    play: () => {},
    jump: () => {},
    land: () => {},
  });

  useGSAP(
    () => {
      const el = root.current;
      if (!el || !enabled) return;
      const q = <T extends Element = SVGElement>(sel: string) =>
        el.querySelector<T>(sel);
      const body = () => q(".fox-body");

      const tricks: Record<Trick, () => void> = {
        wave: () => {
          const arm = q(".fox-paw-r");
          if (!arm) return;
          gsap
            .timeline()
            .to(arm, {
              rotate: -150,
              y: -8,
              svgOrigin: "101 72",
              duration: 0.25,
              ease: "back.out(2)",
            })
            .to(arm, {
              rotate: -115,
              duration: 0.14,
              yoyo: true,
              repeat: 5,
              ease: "sine.inOut",
            })
            .to(arm, { rotate: 0, y: 0, duration: 0.35, ease: "power2.inOut" });
        },
        look: () => {
          const p = q(".fox-pupils");
          if (!p) return;
          gsap
            .timeline()
            .to(p, { x: -3.5, duration: 0.25 })
            .to(p, { x: 3.5, duration: 0.35, delay: 0.5 })
            .to(p, { x: 0, duration: 0.25, delay: 0.5 });
        },
        hop: () => {
          const b = body();
          if (!b) return;
          gsap
            .timeline()
            .to(b, {
              scaleY: 0.86,
              scaleX: 1.08,
              svgOrigin: BODY_ORIGIN,
              duration: 0.12,
            })
            .to(b, {
              y: -18,
              scaleY: 1.06,
              scaleX: 0.96,
              duration: 0.22,
              ease: "power2.out",
            })
            .to(b, {
              y: 0,
              scaleY: 1,
              scaleX: 1,
              duration: 0.5,
              ease: "bounce.out",
            });
        },
        ears: () => {
          const l = q(".fox-ear-l");
          const r = q(".fox-ear-r");
          if (l)
            gsap.fromTo(
              l,
              { rotate: 0 },
              {
                rotate: -14,
                svgOrigin: "40 44",
                duration: 0.08,
                yoyo: true,
                repeat: 3,
              },
            );
          if (r)
            gsap.fromTo(
              r,
              { rotate: 0 },
              {
                rotate: 14,
                svgOrigin: "80 44",
                duration: 0.08,
                yoyo: true,
                repeat: 3,
                delay: 0.15,
              },
            );
        },
        stretch: () => {
          const b = body();
          if (!b) return;
          gsap
            .timeline()
            .to(b, {
              scaleX: 1.14,
              scaleY: 0.88,
              svgOrigin: BODY_ORIGIN,
              duration: 0.5,
              ease: "sine.inOut",
            })
            .to(b, {
              scaleX: 1,
              scaleY: 1,
              duration: 0.7,
              ease: "elastic.out(1, 0.4)",
            });
        },
        tail: () => {
          const t = q(".fox-tail");
          if (!t) return;
          gsap.fromTo(
            t,
            { rotate: 0 },
            {
              rotate: 38,
              svgOrigin: "86 94",
              duration: 0.12,
              yoyo: true,
              repeat: 7,
            },
          );
        },
      };

      api.current = {
        play: (name) => {
          if (!reduced()) tricks[name]();
        },
        jump: () => {
          const b = body();
          if (!b || reduced()) return;
          gsap.to(b, {
            y: -16,
            duration: 0.22,
            yoyo: true,
            repeat: 1,
            ease: "power2.out",
          });
        },
        land: () => {
          const b = body();
          if (!b || reduced()) return;
          gsap
            .timeline()
            .to(b, {
              scaleY: 0.84,
              scaleX: 1.1,
              svgOrigin: BODY_ORIGIN,
              duration: 0.1,
            })
            .to(b, {
              scaleY: 1,
              scaleX: 1,
              duration: 0.6,
              ease: "elastic.out(1, 0.35)",
            });
        },
      };

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Always-on loops: a lazy bob and a tail that keeps swinging.
        gsap.to(q(".fox-bob"), {
          y: -4,
          duration: 1.4,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
        gsap.to(q(".fox-shadow"), {
          scaleX: 0.86,
          svgOrigin: "60 113",
          duration: 1.4,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
        gsap.fromTo(
          q(".fox-tail"),
          { rotate: -9 },
          {
            rotate: 13,
            svgOrigin: "86 94",
            duration: 0.55,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          },
        );
        gsap.to(q(".fox-antenna"), {
          rotate: 7,
          svgOrigin: "60 28",
          duration: 1.1,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
        gsap.to(q(".fox-glow"), {
          opacity: 0.25,
          scale: 0.7,
          svgOrigin: "61 8",
          duration: 1.2,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });

        // Blink every few seconds.
        let blinkTimer = 0;
        const blink = () => {
          const eyes = q(".fox-eyes");
          if (eyes)
            gsap.fromTo(
              eyes,
              { scaleY: 1 },
              {
                scaleY: 0.1,
                svgOrigin: "60 58",
                duration: 0.08,
                yoyo: true,
                repeat: 1,
              },
            );
          blinkTimer = window.setTimeout(blink, 2200 + Math.random() * 3200);
        };
        blinkTimer = window.setTimeout(blink, 2000);

        // A random trick now and then, only while the fox is truly idle.
        let trickTimer = 0;
        const nextTrick = () => {
          if (canPlay.current() && !document.hidden)
            tricks[TRICKS[Math.floor(Math.random() * TRICKS.length)]]();
          trickTimer = window.setTimeout(
            nextTrick,
            7000 + Math.random() * 7000,
          );
        };
        trickTimer = window.setTimeout(nextTrick, 6000);

        // Eyes follow the cursor; the body leans toward it when it is close.
        const onMove = (e: PointerEvent) => {
          const pupils = q(".fox-pupils");
          const b = body();
          const box = el.getBoundingClientRect();
          const dx = e.clientX - (box.left + box.width / 2);
          const dy = e.clientY - (box.top + box.height / 2);
          const flip = el.dataset.flip === "-1" ? -1 : 1;
          const len = Math.hypot(dx, dy) || 1;
          if (pupils)
            gsap.to(pupils, {
              x: ((dx * flip) / len) * 3.5,
              y: (dy / len) * 3,
              duration: 0.3,
              overwrite: "auto",
            });
          if (b && canPlay.current())
            gsap.to(b, {
              rotate:
                Math.hypot(dx, dy) < 180
                  ? gsap.utils.clamp(-8, 8, (dx * flip) / 18)
                  : 0,
              svgOrigin: BODY_ORIGIN,
              duration: 0.5,
              overwrite: "auto",
            });
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        return () => {
          window.clearTimeout(blinkTimer);
          window.clearTimeout(trickTimer);
          window.removeEventListener("pointermove", onMove);
        };
      });
    },
    { scope: root, dependencies: [enabled] },
  );

  return api;
}
