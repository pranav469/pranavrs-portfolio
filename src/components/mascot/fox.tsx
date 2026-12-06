import { cn } from "@/lib/utils";

export type FoxMood = "idle" | "happy" | "love" | "sleep";

const INK = "#0d1b2a";
const BLUE_LIGHT = "#35c2ff";
const BLUE = "#0e8ee0";
const BLUE_DARK = "#0a62a8";
const CREAM = "#eaf7ff";

/**
 * The fox-bot mascot, an original character. Pure SVG; the named classes (`fox-*`) are the
 * hooks `useFoxMotion` animates: tail, antenna, ears, arms, eyes, pupils, body.
 */
export function Fox({
  mood = "idle",
  className,
}: {
  mood?: FoxMood;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden
      className={cn("fox h-full w-full overflow-visible", className)}
    >
      <defs>
        <linearGradient id="fox-body-g" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={BLUE_LIGHT} />
          <stop offset="100%" stopColor={BLUE} />
        </linearGradient>
        <radialGradient id="fox-glow-g">
          <stop offset="0%" stopColor="#fff2a8" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#fff2a8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse
        className="fox-shadow"
        cx="60"
        cy="113"
        rx="28"
        ry="5"
        fill="#000"
        opacity="0.2"
      />

      <g className="fox-bob">
        <g className="fox-body">
          {/* tail: thick curve with a cream tip */}
          <g className="fox-tail">
            <path
              d="M86 94 C 112 98, 118 68, 102 54"
              pathLength="100"
              stroke={BLUE_DARK}
              strokeWidth="13"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M86 94 C 112 98, 118 68, 102 54"
              pathLength="100"
              stroke={BLUE}
              strokeWidth="9"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M86 94 C 112 98, 118 68, 102 54"
              pathLength="100"
              stroke={CREAM}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray="0 74 26"
              fill="none"
            />
          </g>

          {/* antenna */}
          <g className="fox-antenna">
            <path
              d="M60 28 Q 57 18 61 10"
              stroke={BLUE_DARK}
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
            <circle
              className="fox-glow"
              cx="61"
              cy="8"
              r="10"
              fill="url(#fox-glow-g)"
            />
            <circle
              cx="61"
              cy="8"
              r="4.4"
              fill="#ffd84d"
              stroke="#d9a516"
              strokeWidth="1"
            />
          </g>

          {/* ears */}
          <g className="fox-ear-l">
            <path
              d="M27 50 L 28 15 L 54 34 Z"
              fill={BLUE}
              stroke={BLUE_DARK}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M34 38 L 34 24 L 46 33 Z" fill="#ffb4c8" opacity="0.9" />
          </g>
          <g className="fox-ear-r">
            <path
              d="M93 50 L 92 15 L 66 34 Z"
              fill={BLUE}
              stroke={BLUE_DARK}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M86 38 L 86 24 L 74 33 Z" fill="#ffb4c8" opacity="0.9" />
          </g>

          {/* arms */}
          <rect
            className="fox-paw-l"
            x="12"
            y="68"
            width="14"
            height="24"
            rx="7"
            fill={BLUE}
            stroke={BLUE_DARK}
            strokeWidth="2"
          />
          <rect
            className="fox-paw-r"
            x="94"
            y="68"
            width="14"
            height="24"
            rx="7"
            fill={BLUE}
            stroke={BLUE_DARK}
            strokeWidth="2"
          />

          {/* feet */}
          <ellipse cx="44" cy="108" rx="11" ry="6" fill={BLUE_DARK} />
          <ellipse cx="76" cy="108" rx="11" ry="6" fill={BLUE_DARK} />

          {/* body */}
          <rect
            x="19"
            y="26"
            width="82"
            height="84"
            rx="40"
            fill="url(#fox-body-g)"
            stroke={BLUE_DARK}
            strokeWidth="2"
          />
          <ellipse
            cx="44"
            cy="40"
            rx="13"
            ry="6"
            fill="#fff"
            opacity="0.22"
            transform="rotate(-20 44 40)"
          />
          {/* belly screen */}
          <ellipse
            cx="60"
            cy="90"
            rx="23"
            ry="15"
            fill={CREAM}
            opacity="0.92"
          />
          <rect
            x="51"
            y="85"
            width="18"
            height="3"
            rx="1.5"
            fill={BLUE}
            opacity="0.35"
          />

          {/* face */}
          <g className="fox-face">
            <circle cx="33" cy="70" r="5" fill="#ff8fb0" opacity="0.5" />
            <circle cx="87" cy="70" r="5" fill="#ff8fb0" opacity="0.5" />

            <g className="fox-eyes">
              {mood === "idle" && (
                <>
                  <ellipse cx="46" cy="58" rx="10" ry="11.5" fill="#fff" />
                  <ellipse cx="74" cy="58" rx="10" ry="11.5" fill="#fff" />
                  <g className="fox-pupils">
                    <circle cx="46" cy="59" r="6" fill={INK} />
                    <circle cx="74" cy="59" r="6" fill={INK} />
                    <circle cx="48.2" cy="56.6" r="2" fill="#fff" />
                    <circle cx="76.2" cy="56.6" r="2" fill="#fff" />
                  </g>
                </>
              )}
              {mood === "happy" && (
                <g
                  stroke={INK}
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  fill="none"
                >
                  <path d="M37 61 Q46 50 55 61" />
                  <path d="M65 61 Q74 50 83 61" />
                </g>
              )}
              {mood === "love" && (
                <g fill="#ff4f86">
                  <path d="M46 67 C 35 59, 38 49, 46 53 C 54 49, 57 59, 46 67 Z" />
                  <path d="M74 67 C 63 59, 66 49, 74 53 C 82 49, 85 59, 74 67 Z" />
                </g>
              )}
              {mood === "sleep" && (
                <g
                  stroke={INK}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  fill="none"
                >
                  <path d="M37 58 Q46 65 55 58" />
                  <path d="M65 58 Q74 65 83 58" />
                </g>
              )}
            </g>

            <ellipse cx="60" cy="69" rx="3.6" ry="2.7" fill={INK} />
            {mood === "happy" || mood === "love" ? (
              <path
                d="M52 74 Q60 86 68 74 Z"
                fill="#7a1f3d"
                stroke={INK}
                strokeWidth="2"
                strokeLinejoin="round"
              />
            ) : (
              <path
                d="M53 74 Q56.5 78 60 74 Q63.5 78 67 74"
                stroke={INK}
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
            )}
          </g>
        </g>
      </g>

      {mood === "sleep" && (
        <g className="fox-z" fill={BLUE_DARK} fontWeight="700">
          <text x="92" y="30" fontSize="14">
            z
          </text>
          <text x="102" y="18" fontSize="10">
            z
          </text>
        </g>
      )}
    </svg>
  );
}
