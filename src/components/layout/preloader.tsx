"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { markPreloaderDone } from "@/lib/preloader";
import { profile } from "@/content/profile";

const SEEN_KEY = "preloaded";

/** Full-screen intro: name mask-reveal, 0→100 counter, progress line, then slides up. Plays once per session. */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const line = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;

      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (reduce || sessionStorage.getItem(SEEN_KEY) === "1") {
        el.style.display = "none";
        markPreloaderDone();
        return;
      }

      document.body.style.overflow = "hidden";
      const state = { v: 0 };

      gsap
        .timeline({
          onComplete: () => {
            el.style.display = "none";
            document.body.style.overflow = "";
            sessionStorage.setItem(SEEN_KEY, "1");
            markPreloaderDone();
          },
        })
        .from("[data-pre-line]", {
          yPercent: 110,
          duration: 0.8,
          stagger: 0.1,
          ease: "power4.out",
        })
        .to(
          state,
          {
            v: 100,
            duration: 1.4,
            ease: "power2.inOut",
            onUpdate: () => {
              if (counter.current) {
                counter.current.textContent = String(
                  Math.round(state.v),
                ).padStart(3, "0");
              }
            },
          },
          "<0.2",
        )
        .to(
          line.current,
          { scaleX: 1, duration: 1.4, ease: "power2.inOut" },
          "<",
        )
        .to(
          el,
          { yPercent: -100, duration: 0.9, ease: "power4.inOut" },
          ">0.2",
        );

      return () => {
        document.body.style.overflow = "";
      };
    },
    { scope: root },
  );

  return (
    <>
      <noscript>
        <style>{"[data-preloader]{display:none!important}"}</style>
      </noscript>
      <div
        ref={root}
        data-preloader
        role="status"
        aria-label="Loading"
        className="fixed inset-0 z-[100] flex flex-col justify-between bg-ink p-6 text-canvas sm:p-10"
      >
        <span className="text-sm font-medium opacity-70">{profile.role}</span>
        <div>
          <div className="flex flex-wrap gap-x-4 text-[clamp(48px,9vw,140px)] leading-[0.95] font-semibold tracking-[-0.05em]">
            {profile.name.split(" ").map((word) => (
              <span key={word} className="block overflow-hidden pb-[0.1em]">
                <span data-pre-line className="block">
                  {word}
                </span>
              </span>
            ))}
          </div>
          <div className="mt-8 flex items-end justify-between gap-6">
            <div className="h-px flex-1 bg-canvas/20">
              <div ref={line} className="h-px origin-left scale-x-0 bg-brand" />
            </div>
            <span
              ref={counter}
              className="text-[clamp(32px,4vw,56px)] font-semibold tracking-[-0.04em] tabular-nums"
            >
              000
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
