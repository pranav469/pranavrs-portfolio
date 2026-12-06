"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { profile } from "@/content/profile";

const CHARS = " .,:;-=+<>/()[]{}*#01%@";
const COLS = 96;
const SIZE = 900;

/**
 * Photo with a code/binary rendering of the same image revealed on one side of a
 * divider. The divider follows the pointer; a lens around the cursor also reveals it.
 * On touch devices the divider sweeps slowly by itself; with reduced motion it stays put.
 */
export function HeroPortrait({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  // Render the photo as characters, darker pixels get denser glyphs.
  useEffect(() => {
    let alive = true;
    const img = new window.Image();
    img.src = "/images/profile-code.jpg";
    img.onload = () => {
      const el = canvas.current;
      if (!alive || !el) return;
      el.width = SIZE;
      el.height = SIZE;
      const ctx = el.getContext("2d");
      if (!ctx) return;
      const rows = COLS;
      const tmp = document.createElement("canvas");
      tmp.width = COLS;
      tmp.height = rows;
      const t = tmp.getContext("2d", { willReadFrequently: true });
      if (!t) return;
      t.drawImage(img, 0, 0, COLS, rows);
      const px = t.getImageData(0, 0, COLS, rows).data;

      const cell = SIZE / COLS;
      ctx.fillStyle = "#06101a";
      ctx.fillRect(0, 0, SIZE, SIZE);
      ctx.font = `600 ${cell * 1.25}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textBaseline = "top";
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < COLS; x++) {
          const i = (y * COLS + x) * 4;
          const lum =
            (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255;
          // Darker pixels get denser, brighter glyphs, so hair, shadows and the shirt read clearly.
          const dark = 1 - lum;
          const k = Math.min(
            CHARS.length - 1,
            Math.floor(Math.pow(dark, 0.8) * 1.5 * CHARS.length),
          );
          if (k <= 0) continue;
          const v = 120 + Math.round(dark * 135);
          ctx.fillStyle = `rgb(${Math.round(v * 0.15)}, ${Math.round(v * 0.72)}, ${v})`;
          ctx.fillText(CHARS[k], x * cell, y * cell);
        }
      }
    };
    return () => {
      alive = false;
      img.onload = null;
    };
  }, []);

  // Drive --split / --mx / --my / --r from the pointer.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const s = {
      split: 50,
      ts: 50,
      x: -999,
      y: -999,
      tx: -999,
      ty: -999,
      r: 0,
      tr: 0,
    };
    let raf = 0;
    let visible = true;

    const tick = (now: number) => {
      if (!fine && !reduce) s.ts = 50 + 22 * Math.sin(now / 1800);
      const k = reduce ? 1 : 0.12;
      s.split += (s.ts - s.split) * k;
      s.x += (s.tx - s.x) * (reduce ? 1 : 0.2);
      s.y += (s.ty - s.y) * (reduce ? 1 : 0.2);
      s.r += (s.tr - s.r) * k;
      el.style.setProperty("--split", `${s.split}%`);
      el.style.setProperty("--mx", `${s.x}px`);
      el.style.setProperty("--my", `${s.y}px`);
      el.style.setProperty("--r", `${s.r}px`);
      if (visible && !reduce) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const inside =
        e.clientX > box.left &&
        e.clientX < box.right &&
        e.clientY > box.top &&
        e.clientY < box.bottom;
      s.ts = 15 + ((e.clientX - box.left) / box.width) * 70;
      s.tx = e.clientX - box.left;
      s.ty = e.clientY - box.top;
      s.tr = inside ? 0.16 * box.width : 0;
      if (reduce) tick(0);
    };
    const onLeave = () => {
      s.ts = 50;
      s.tr = 0;
      if (reduce) tick(0);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !reduce) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(el);
    if (fine) {
      window.addEventListener("pointermove", onMove, { passive: true });
      el.addEventListener("pointerleave", onLeave);
    }
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={host}
      className={`hero-split relative aspect-square w-full overflow-hidden rounded-[36px] bg-surface ${className ?? ""}`}
    >
      <Image
        src={profile.photo || "/images/profile.jpg"}
        alt={`Portrait of ${profile.name}`}
        fill
        priority
        sizes="(min-width: 1024px) 420px, 380px"
        className="object-cover"
      />
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="hero-split-code absolute inset-0 h-full w-full"
      />
      <span
        aria-hidden="true"
        className="hero-split-divider absolute inset-y-0 w-px bg-brand"
      />
    </div>
  );
}
