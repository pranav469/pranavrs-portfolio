"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const BASE_SPEED = 0.07; // px per ms
const MAX_BOOST = 12;

/**
 * Hero ticker driven by the GSAP ticker instead of CSS keyframes, so direction and speed can
 * react to scrolling: it starts drifting left to right, flips to right to left when the page is
 * scrolled down (and back when scrolled up), and scroll velocity briefly speeds it up.
 * The content is rendered twice and the track wraps at half its width. Static under reduced motion.
 */
export function ScrollMarquee({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      const t = track.current;
      if (!el || !t) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let x = 0;
        let dir = 1; // 1 = left to right, -1 = right to left
        let boost = 0;
        let visible = true;
        let ready = false;

        const st = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            dir = self.direction === 1 ? -1 : 1;
            boost = Math.min(Math.abs(self.getVelocity()) / 300, MAX_BOOST);
          },
        });

        const io = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
        });
        io.observe(el);

        const tick = (_time: number, delta: number) => {
          if (!visible || document.hidden) return;
          const w = t.scrollWidth / 2;
          if (!w) return;
          if (!ready) {
            x = -w / 2; // start mid-loop so both edges are already filled
            ready = true;
          }
          x += dir * (BASE_SPEED + 0.05 * boost) * delta;
          boost *= 0.92;
          if (x > 0) x -= w;
          if (x <= -w) x += w;
          gsap.set(t, { x });
        };
        gsap.ticker.add(tick);

        return () => {
          gsap.ticker.remove(tick);
          st.kill();
          io.disconnect();
          gsap.set(t, { clearProps: "transform" });
        };
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={cn("overflow-hidden", className)}>
      <div ref={track} className="flex w-max will-change-transform">
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
