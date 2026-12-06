import { cn } from "@/lib/utils";

type MarqueeProps = {
  children: React.ReactNode;
  className?: string;
  reverse?: boolean;
  /** Seconds for one full loop. */
  duration?: number;
  pauseOnHover?: boolean;
};

/** Seamless CSS marquee: content is rendered twice and the track shifts by 50%. */
export function Marquee({
  children,
  className,
  reverse,
  duration = 40,
  pauseOnHover = true,
}: MarqueeProps) {
  const copy = "flex shrink-0 items-center gap-8 pr-8";
  return (
    <div className={cn("group flex overflow-hidden", className)}>
      <div
        className={cn(
          "flex w-max",
          reverse ? "animate-marquee-reverse" : "animate-marquee",
          pauseOnHover && "group-hover:[animation-play-state:paused]",
        )}
        style={{ animationDuration: `${duration}s` }}
      >
        <div className={copy}>{children}</div>
        <div className={copy} aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
