"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { SlideOverlay } from "@/content/projects";

const HOLD_MS = 3000;
const PAN_HOLD_MS = 7000;
const FADE_MS = 500;

/**
 * Screens that fade in one after another inside a device. A slide listed in `pan`
 * is taller than the screen: it holds longer and scrolls from top to bottom.
 * A slide with an entry in `overlays` gets that layer (a tab bar) pinned to the bottom.
 */
export function PhoneSlides({
  slides,
  pan = [],
  overlays = {},
  alt,
}: {
  slides: string[];
  pan?: string[];
  overlays?: Record<string, SlideOverlay>;
  alt: string;
}) {
  const [active, setActive] = useState(0);
  // Nothing moves until the device is on screen: the first slide must render at its
  // start position before a tall one can scroll, and the visitor should see it from the top.
  const [started, setStarted] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = anchor.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    const hold = pan.includes(slides[active]) ? PAN_HOLD_MS : HOLD_MS;
    const t = setTimeout(() => setActive((i) => (i + 1) % slides.length), hold);
    return () => clearTimeout(t);
  }, [started, active, slides, pan]);

  return (
    <>
      <span ref={anchor} aria-hidden className="absolute inset-0" />
      {slides.map((src, i) => {
        const on = i === active && started;
        const shown = i === active;
        const tall = pan.includes(src);
        return (
          <Image
            key={src}
            src={src}
            alt={`${alt} ${i + 1} of ${slides.length}`}
            fill
            sizes="220px"
            className="object-cover"
            style={{
              opacity: shown ? 1 : 0,
              objectPosition: tall && on ? "50% 100%" : "50% 0%",
              transition: tall
                ? on
                  ? `opacity ${FADE_MS}ms, object-position ${PAN_HOLD_MS - 2 * FADE_MS - 800}ms linear ${FADE_MS + 600}ms`
                  : `opacity ${FADE_MS}ms, object-position 0s ${FADE_MS}ms`
                : `opacity ${FADE_MS}ms`,
            }}
          />
        );
      })}
      {slides.map((src, i) => {
        const overlay = overlays[src];
        if (!overlay) return null;
        return (
          <Image
            key={overlay.src + src}
            src={overlay.src}
            alt=""
            aria-hidden
            width={overlay.width}
            height={overlay.height}
            sizes="220px"
            className="absolute inset-x-0 bottom-0 h-auto w-full"
            style={{
              opacity: i === active ? 1 : 0,
              transition: `opacity ${FADE_MS}ms`,
            }}
          />
        );
      })}
    </>
  );
}
