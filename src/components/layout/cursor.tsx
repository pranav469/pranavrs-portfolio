"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const INTERACTIVE = "a, button, [role='button'], [data-cursor]";

/** Ring + dot cursor. Desktop with a fine pointer only; disabled for reduced motion. */
export function Cursor() {
  const layer = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const fine = window.matchMedia(
        "(hover: hover) and (pointer: fine)",
      ).matches;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (!fine || reduce || !layer.current || !ring.current || !dot.current)
        return;

      const root = document.documentElement;
      root.classList.add("has-cursor");
      gsap.set([ring.current, dot.current], { xPercent: -50, yPercent: -50 });

      const ringX = gsap.quickTo(ring.current, "x", {
        duration: 0.45,
        ease: "power3",
      });
      const ringY = gsap.quickTo(ring.current, "y", {
        duration: 0.45,
        ease: "power3",
      });
      const dotX = gsap.quickTo(dot.current, "x", {
        duration: 0.08,
        ease: "power3",
      });
      const dotY = gsap.quickTo(dot.current, "y", {
        duration: 0.08,
        ease: "power3",
      });

      const onMove = (e: MouseEvent) => {
        gsap.to(layer.current, {
          autoAlpha: 1,
          duration: 0.2,
          overwrite: "auto",
        });
        ringX(e.clientX);
        ringY(e.clientY);
        dotX(e.clientX);
        dotY(e.clientY);
      };
      const onOver = (e: MouseEvent) => {
        const hot = (e.target as Element | null)?.closest(INTERACTIVE);
        gsap.to(ring.current, {
          scale: hot ? 1.7 : 1,
          duration: 0.3,
          ease: "power3.out",
        });
        gsap.to(dot.current, { scale: hot ? 0 : 1, duration: 0.2 });
      };
      const onLeave = () =>
        gsap.to(layer.current, { autoAlpha: 0, duration: 0.2 });

      window.addEventListener("mousemove", onMove);
      document.addEventListener("mouseover", onOver);
      document.documentElement.addEventListener("mouseleave", onLeave);

      return () => {
        root.classList.remove("has-cursor");
        window.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseover", onOver);
        document.documentElement.removeEventListener("mouseleave", onLeave);
      };
    },
    { scope: layer },
  );

  return (
    <div
      ref={layer}
      aria-hidden
      className="pointer-events-none invisible fixed inset-0 z-[90] opacity-0"
    >
      <div
        ref={ring}
        className="absolute top-0 left-0 h-9 w-9 rounded-full border border-brand"
      />
      <div
        ref={dot}
        className="absolute top-0 left-0 h-1.5 w-1.5 rounded-full bg-brand"
      />
    </div>
  );
}
