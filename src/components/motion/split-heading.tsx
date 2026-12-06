"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { whenPreloaderDone } from "@/lib/preloader";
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

        const tween = gsap.fromTo(
          targets,
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: 1,
            stagger: 0.1,
            ease: "power4.out",
            ...(trigger === "load"
              ? { paused: true }
              : {
                  scrollTrigger: {
                    trigger: ref.current,
                    start: "top 85%",
                    once: true,
                  },
                }),
          },
        );

        if (trigger === "load") {
          return whenPreloaderDone(() => void tween.play());
        }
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
