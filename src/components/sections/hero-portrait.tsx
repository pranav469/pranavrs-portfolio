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

  // Hover: a divider follows the cursor, code grains fill the right side; leaving undoes it.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const s = { split: 50, ts: 50, on: 0, ton: 0 };
    let raf = 0;
    const tick = () => {
      s.split += (s.ts - s.split) * 0.2;
      s.on += (s.ton - s.on) * 0.15;
      el.style.setProperty("--split", `${s.split}%`);
      el.style.setProperty("--on", `${s.on}`);
      const moving =
        Math.abs(s.ts - s.split) > 0.05 || Math.abs(s.ton - s.on) > 0.01;
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const box = el.getBoundingClientRect();
      const x = ((e.clientX - box.left) / box.width) * 100;
      if (s.ton === 0) s.split = x;
      s.ts = x;
      s.ton = 1;
      kick();
    };
    const onLeave = () => {
      s.ton = 0;
      kick();
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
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
