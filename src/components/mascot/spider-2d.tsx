import { cn } from "@/lib/utils";

export type HeroMood = "idle" | "happy" | "love" | "sleep" | "anxious";

const SUIT = "#1e88e5";
const SUIT_DARK = "#0b2a4a";
const LINE = "#cfeaff";
const INK = "#0a0f1a";

/** Flat SVG version of the web-slinger, used when WebGL is unavailable. Original design, no logo. */
export function Spider2D({
  mood = "idle",
  drinking = false,
  className,
}: {
  mood?: HeroMood;
  drinking?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 120"
      aria-hidden
      className={cn("spider2d h-full w-full overflow-visible", className)}
    >
      <ellipse cx="50" cy="114" rx="26" ry="4.5" fill="#000" opacity="0.2" />
      <g className="spider2d-bob">
        {/* legs */}
        <rect x="36" y="86" width="11" height="20" rx="5.5" fill={SUIT_DARK} />
        <rect x="53" y="86" width="11" height="20" rx="5.5" fill={SUIT_DARK} />
        <ellipse cx="41.5" cy="107" rx="8" ry="5" fill="#fff" />
        <ellipse cx="58.5" cy="107" rx="8" ry="5" fill="#fff" />
        {/* arms */}
        <rect x="22" y="68" width="9" height="20" rx="4.5" fill={SUIT} />
        <rect x="69" y="68" width="9" height="20" rx="4.5" fill={SUIT} />
        <circle cx="26.5" cy="90" r="5.5" fill="#fff" />
        <circle cx="73.5" cy="90" r="5.5" fill="#fff" />
        {/* torso */}
        <rect x="32" y="66" width="36" height="30" rx="14" fill={SUIT} />
        <rect x="32" y="82" width="36" height="14" rx="7" fill={SUIT_DARK} />
        <rect x="32" y="80" width="36" height="3" fill="#fff" opacity="0.9" />
        {/* head */}
        <circle
          cx="50"
          cy="40"
          r="35"
          fill={SUIT}
          stroke={INK}
          strokeWidth="2.5"
        />
        <circle
          cx="86"
          cy="42"
          r="5"
          fill={SUIT}
          stroke={INK}
          strokeWidth="2"
        />
        <g
          fill="none"
          stroke={LINE}
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.85"
        >
          <path d="M50 5 V75 M50 5 Q22 22 16 48 M50 5 Q78 22 84 48 M50 5 Q36 30 30 70 M50 5 Q64 30 70 70" />
          <path d="M26 20 Q50 30 74 20 M17 36 Q50 50 83 36 M18 54 Q50 66 82 54" />
        </g>
        {drinking && mood === "idle" && (
          <g className="spider2d-sip">
            <rect
              x="60"
              y="52"
              width="13"
              height="24"
              rx="3"
              fill="#d62828"
              stroke={INK}
              strokeWidth="1.5"
            />
            <path
              d="M60 62 Q66.5 56 73 62 L73 68 Q66.5 62 60 68 Z"
              fill="#fff"
            />
            <rect
              x="60"
              y="50"
              width="13"
              height="4"
              rx="2"
              fill="#d9dde3"
              stroke={INK}
              strokeWidth="1"
            />
          </g>
        )}
        {/* eyes */}
        {mood === "idle" && (
          <>
            <g transform="rotate(-24 34 44)">
              <ellipse
                cx="34"
                cy="44"
                rx="12"
                ry="8.5"
                fill="#fff"
                stroke={INK}
                strokeWidth="2.5"
              />
            </g>
            <g transform="rotate(24 66 44)">
              <ellipse
                cx="66"
                cy="44"
                rx="12"
                ry="8.5"
                fill="#fff"
                stroke={INK}
                strokeWidth="2.5"
              />
            </g>
          </>
        )}
        {mood === "anxious" && (
          <>
            <g fill="#fff" stroke={INK} strokeWidth="2.5">
              <ellipse cx="34" cy="44" rx="12" ry="12" />
              <ellipse cx="66" cy="44" rx="12" ry="12" />
            </g>
            <g fill={INK}>
              <circle cx="31" cy="46" r="3" />
              <circle cx="63" cy="46" r="3" />
            </g>
            <path
              d="M80 18 C84 26 86 30 82 34 C78 34 76 28 80 18 Z"
              fill="#7fd6ff"
              stroke={INK}
              strokeWidth="1"
            />
          </>
        )}
        {mood === "happy" && (
          <g stroke={INK} strokeWidth="3.4" strokeLinecap="round" fill="none">
            <path d="M23 46 Q34 36 45 46" />
            <path d="M55 46 Q66 36 77 46" />
          </g>
        )}
        {mood === "love" && (
          <g fill="#ff5c8d">
            <path d="M34 54 C22 46, 25 36, 34 40 C43 36, 46 46, 34 54 Z" />
            <path d="M66 54 C54 46, 57 36, 66 40 C75 36, 78 46, 66 54 Z" />
          </g>
        )}
        {mood === "sleep" && (
          <g stroke={INK} strokeWidth="3.4" strokeLinecap="round" fill="none">
            <path d="M23 44 Q34 52 45 44" />
            <path d="M55 44 Q66 52 77 44" />
          </g>
        )}
      </g>
      {mood === "sleep" && (
        <g className="fox-z" fill={SUIT} fontWeight="700">
          <text x="84" y="22" fontSize="14">
            z
          </text>
          <text x="94" y="10" fontSize="10">
            z
          </text>
        </g>
      )}
    </svg>
  );
}
