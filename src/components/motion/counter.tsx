"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

type CounterProps = {
  to: number;
  suffix?: string;
  decimals?: number;
  className?: string;
};

/** Counts from 0 to `to` when scrolled into view. Final value is the SSR/no-motion fallback. */
export function Counter({
  to,
  suffix = "",
  decimals = 0,
  className,
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const format = (n: number) => `${n.toFixed(decimals)}${suffix}`;

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const state = { v: 0 };
        el.textContent = format(0);
        gsap.to(state, {
          v: to,
          duration: 1.6,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = format(state.v);
          },
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <span ref={ref} className={className}>
      {format(to)}
    </span>
  );
}
