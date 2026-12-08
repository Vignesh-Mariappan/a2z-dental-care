/**
 * Animated inline SVG icons for WhyChooseUs (owner: sections-a). Pure SVG + CSS: the keyframes
 * live in WhyChooseUs.tsx (`wcu-*`). All paths use pathLength="1" so one dash rule draws them.
 * Icons are fully drawn in the static HTML; the draw-in only plays once the card scrolls into
 * view (`[data-play="true"]`), and the hover motion is transform-only.
 */
import type { ReactNode } from "react";

export type WhyIconName = "award" | "scan" | "users" | "heart" | "wallet" | "clock";

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-full overflow-visible"
    >
      {children}
    </svg>
  );
}

const P = ({ d, className = "" }: { d: string; className?: string }) => (
  <path d={d} pathLength={1} className={`wcu-stroke ${className}`} />
);

const icons: Record<WhyIconName, ReactNode> = {
  award: (
    <Svg>
      <circle cx="24" cy="19" r="12" pathLength={1} className="wcu-stroke" />
      <P d="M18.5 19.5l4 4 7.5-8" className="wcu-delay-1" />
      <P d="M17 30l-3 14 10-5 10 5-3-14" className="wcu-delay-2" />
    </Svg>
  ),
  scan: (
    <Svg>
      <P d="M6 16V9a3 3 0 013-3h7M32 6h7a3 3 0 013 3v7M42 32v7a3 3 0 01-3 3h-7M16 42H9a3 3 0 01-3-3v-7" />
      <path
        d="M12 24h24"
        pathLength={1}
        className="wcu-stroke wcu-delay-1 wcu-scanline origin-center"
      />
      <P
        d="M24 14c-3-2-8-1-8 4 0 4 2 6 2 10 0 3 1 5 2.5 5s1.5-4 3.5-4 2 4 3.5 4S29 31 29 28c0-4 3-6 3-10 0-5-5-6-8-4z"
        className="wcu-delay-2"
      />
    </Svg>
  ),
  users: (
    <Svg>
      <circle cx="19" cy="16" r="7" pathLength={1} className="wcu-stroke" />
      <P d="M5 41c0-8 6-13 14-13s14 5 14 13" className="wcu-delay-1" />
      <P d="M31 9.5a7 7 0 010 13M36 29c4.5 1.5 7 5.5 7 12" className="wcu-delay-2" />
    </Svg>
  ),
  heart: (
    <Svg>
      <g className="wcu-heart origin-center">
        <P d="M24 41S6 30.5 6 18.5A9.5 9.5 0 0124 13a9.5 9.5 0 0118 5.5C42 30.5 24 41 24 41z" />
      </g>
      <P d="M13 24h6l3-5 4 9 3-4h6" className="wcu-delay-2" />
    </Svg>
  ),
  wallet: (
    <Svg>
      <P d="M39 17V12a3 3 0 00-3-3H11a5 5 0 00-5 5v20a5 5 0 005 5h25a3 3 0 003-3v-5" />
      <P
        d="M6 14a5 5 0 005 5h28a3 3 0 013 3v8a3 3 0 01-3 3H31a5 5 0 010-10h11"
        className="wcu-delay-1"
      />
      <circle cx="32" cy="26" r="1.2" fill="currentColor" stroke="none" />
    </Svg>
  ),
  clock: (
    <Svg>
      <circle cx="24" cy="24" r="18" pathLength={1} className="wcu-stroke" />
      <g className="wcu-hand-min" style={{ transformOrigin: "24px 24px" }}>
        <P d="M24 24V11" className="wcu-delay-1" />
      </g>
      <g className="wcu-hand-hour" style={{ transformOrigin: "24px 24px" }}>
        <P d="M24 24l8 5" className="wcu-delay-2" />
      </g>
    </Svg>
  ),
};

export function WhyIcon({ name }: { name: WhyIconName }) {
  return <>{icons[name]}</>;
}
