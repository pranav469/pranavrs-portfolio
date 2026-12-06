"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { whenPreloaderDone } from "@/lib/preloader";
import { cn } from "@/lib/utils";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  /** Seconds. */
  delay?: number;
  /** Start offset in px. */
  y?: number;
  /** For above-the-fold content: play after the preloader instead of on scroll. */
  onLoad?: boolean;
};

/** Fades and slides its children up once when scrolled into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 32,
  onLoad,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tween = gsap.from(ref.current, {
          y,
          autoAlpha: 0,
          duration: 0.9,
          delay,
          ease: "power3.out",
          ...(onLoad
            ? { paused: true }
            : {
                scrollTrigger: {
                  trigger: ref.current,
                  start: "top 88%",
                  once: true,
                },
              }),
        });
        if (onLoad) return whenPreloaderDone(() => void tween.play());
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={cn(className)}>
      {children}
    </div>
  );
}
