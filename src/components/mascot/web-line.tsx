"use client";

// The api handle is mutated imperatively on purpose so per-frame updates skip React.
/* eslint-disable react-hooks/immutability */

import { useEffect, type RefObject } from "react";

/** Imperative handle: the mascot updates the line every frame without re-rendering React. */
export type WebLineApi = {
  /** Draw the thread from a fixed anchor to the hero's hand. */
  show: (ax: number, ay: number, hx: number, hy: number) => void;
  hide: () => void;
};

export const createWebLineApi = (): WebLineApi => ({
  show: () => {},
  hide: () => {},
});

/** Full-viewport overlay holding the single web thread the hero swings on. */
export function WebLine({ api }: { api: RefObject<WebLineApi> }) {
  useEffect(() => {
    const a = api.current;
    const svg = document.getElementById("hero-web") as SVGSVGElement | null;
    if (!svg) return;
    const line = svg.querySelector("line")!;
    const dot = svg.querySelector("circle")!;
    a.show = (ax, ay, hx, hy) => {
      svg.style.opacity = "1";
      line.setAttribute("x1", String(ax));
      line.setAttribute("y1", String(ay));
      line.setAttribute("x2", String(hx));
      line.setAttribute("y2", String(hy));
      dot.setAttribute("cx", String(ax));
      dot.setAttribute("cy", String(ay));
    };
    a.hide = () => {
      svg.style.opacity = "0";
    };
    return () => {
      a.show = () => {};
      a.hide = () => {};
    };
  }, [api]);

  return (
    <svg
      id="hero-web"
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[38] h-full w-full opacity-0 transition-opacity duration-200"
    >
      <line stroke="#e8f4ff" strokeWidth="1.6" strokeLinecap="round" />
      <circle r="3" fill="#e8f4ff" />
    </svg>
  );
}
