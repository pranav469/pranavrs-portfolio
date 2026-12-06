import { cn } from "@/lib/utils";

/** Pixel: an original phone-bot. Pure SVG; legs animate while `walking`. */
export function Pixel({
  walking,
  className,
}: {
  walking?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 -6 64 94"
      aria-hidden
      className={cn(
        "pixel pixel-bob overflow-visible",
        walking && "is-walking",
        className,
      )}
    >
      {/* antenna */}
      <line
        x1="32"
        y1="6"
        x2="32"
        y2="-1"
        stroke="#1b1f27"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="-3" r="3.2" fill="var(--brand)" />
      {/* legs */}
      <rect
        className="pixel-leg pixel-leg-l"
        x="20"
        y="68"
        width="8"
        height="15"
        rx="4"
        fill="#1b1f27"
      />
      <rect
        className="pixel-leg pixel-leg-r"
        x="36"
        y="68"
        width="8"
        height="15"
        rx="4"
        fill="#1b1f27"
      />
      {/* body */}
      <rect
        x="8"
        y="6"
        width="48"
        height="66"
        rx="14"
        fill="#1b1f27"
        stroke="var(--brand)"
        strokeWidth="1.5"
      />
      {/* screen */}
      <rect x="14" y="13" width="36" height="52" rx="9" fill="#dff1ff" />
      {/* face */}
      <ellipse
        className="pixel-eye"
        cx="25"
        cy="33"
        rx="3.6"
        ry="4.4"
        fill="#1b1f27"
      />
      <ellipse
        className="pixel-eye"
        cx="39"
        cy="33"
        rx="3.6"
        ry="4.4"
        fill="#1b1f27"
      />
      <circle cx="21" cy="42" r="2.6" fill="#ffb4c0" opacity="0.8" />
      <circle cx="43" cy="42" r="2.6" fill="#ffb4c0" opacity="0.8" />
      <path
        d="M26 45 Q32 51 38 45"
        fill="none"
        stroke="#1b1f27"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* speaker slit */}
      <rect
        x="27"
        y="16"
        width="10"
        height="2.4"
        rx="1.2"
        fill="#1b1f27"
        opacity="0.35"
      />
    </svg>
  );
}
