"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export type Particle = { id: number; kind: "heart" | "star"; dx: number };

const PATHS = {
  heart:
    "M12 21 C 3 14, 4 6, 9 6 C 11 6, 12 8, 12 8 C 12 8, 13 6, 15 6 C 20 6, 21 14, 12 21 Z",
  star: "M12 2 L14.8 8.6 L22 9.3 L16.5 14 L18.2 21 L12 17.3 L5.8 21 L7.5 14 L2 9.3 L9.2 8.6 Z",
};

/** One floating heart or star. Rises, drifts and fades, then removes itself. */
export function FoxParticle({
  particle,
  onDone,
}: {
  particle: Particle;
  onDone: (id: number) => void;
}) {
  const ref = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const t = window.setTimeout(() => onDone(particle.id), 700);
        return () => window.clearTimeout(t);
      }
      gsap.fromTo(
        el,
        { y: 0, x: 0, scale: 0.4, opacity: 0 },
        {
          y: -70 - Math.random() * 30,
          x: particle.dx,
          scale: 1,
          opacity: 1,
          duration: 0.5,
          ease: "power2.out",
          onComplete: () =>
            gsap.to(el, {
              opacity: 0,
              y: "-=20",
              duration: 0.6,
              onComplete: () => onDone(particle.id),
            }),
        },
      );
    },
    { scope: ref },
  );

  return (
    <svg
      ref={ref}
      aria-hidden
      viewBox="0 0 24 24"
      className="pointer-events-none absolute top-6 left-1/2 h-5 w-5 opacity-0"
      fill={particle.kind === "heart" ? "#ff4f86" : "#ffd84d"}
    >
      <path d={PATHS[particle.kind]} />
    </svg>
  );
}
