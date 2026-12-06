"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type SplitHeadingProps = {
  /** One entry per visual line; each line is revealed from a mask. */
  lines: string[];
  as?: "h1" | "h2" | "h3";
  className?: string;
  /** "scroll" reveals when visible; "load" waits for the preloader, then plays. */
  trigger?: "scroll" | "load";
};

export function SplitHeading({
  lines,
  as: Tag = "h2",
  className,
  trigger = "scroll",
}: SplitHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const targets = ref.current?.querySelectorAll("[data-line]");
        if (!targets?.length) return;

        const play = () =>
          gsap.to(targets, {
            yPercent: 0,
            duration: 1,
            stagger: 0.1,
            ease: "power4.out",
          });

        gsap.set(targets, { yPercent: 110 });

        if (trigger === "load") {
          const preloader =
            document.querySelector<HTMLElement>("[data-preloader]");
          const waiting = preloader && preloader.style.display !== "none";
          if (waiting) {
            window.addEventListener("preloader:done", play, { once: true });
            return () => window.removeEventListener("preloader:done", play);
          }
          play();
          return;
        }

        gsap.to(targets, {
          yPercent: 0,
          duration: 1,
          stagger: 0.1,
          ease: "power4.out",
          scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={cn(className)}>
      {lines.map((line) => (
        <span
          key={line}
          className="-mb-[0.1em] block overflow-hidden pb-[0.1em]"
        >
          <span data-line className="block">
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
