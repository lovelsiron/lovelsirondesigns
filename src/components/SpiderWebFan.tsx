"use client";

import { motion } from "framer-motion";

type Pt = [number, number];
type QuadCurve = [Pt, Pt, Pt];

const HUB: Pt = [120, 152];

// 5 primary webbed fan spokes + 1 loose outer guard strand matching the classic Spider-Man web fan
const FAN_SPOKES: QuadCurve[] = [
  [HUB, [76, 122], [18, 108]],
  [HUB, [84, 102], [40, 62]],
  [HUB, [100, 90], [78, 30]],
  [HUB, [125, 82], [130, 16]],
  [HUB, [152, 86], [190, 20]],
];

const OUTER_GUARD_STRAND: QuadCurve = [[120, 142], [160, 84], [220, 48]];

function quadPoint([p0, p1, p2]: QuadCurve, t: number): Pt {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
  ];
}

function toQuadPath([p0, p1, p2]: QuadCurve): string {
  return `M ${p0[0]} ${p0[1]} Q ${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`;
}

const SPOKE_PATHS = FAN_SPOKES.map(toQuadPath);
const GUARD_PATH = toQuadPath(OUTER_GUARD_STRAND);

// 4 concentric tiers of concave scalloped arcs cleanly connecting adjacent fan spokes
const ARC_TIERS = [0.27, 0.47, 0.67, 0.87];
const SCALLOP_TIERS: string[][] = ARC_TIERS.map((t) => {
  const arcs: string[] = [];
  for (let i = 0; i < FAN_SPOKES.length - 1; i++) {
    const a = quadPoint(FAN_SPOKES[i], t);
    const b = quadPoint(FAN_SPOKES[i + 1], t);
    const midX = (a[0] + b[0]) / 2;
    const midY = (a[1] + b[1]) / 2;
    // Pull control point slightly toward the hub for classic concave spider-web scallops
    const pull = 0.2;
    const cx = (midX + (HUB[0] - midX) * pull).toFixed(1);
    const cy = (midY + (HUB[1] - midY) * pull).toFixed(1);
    arcs.push(`M ${a[0].toFixed(1)} ${a[1].toFixed(1)} Q ${cx} ${cy} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`);
  }
  return arcs;
});

interface SpiderWebFanProps {
  /** Direction the fan shoots toward */
  direction: "left" | "right" | "down" | "up";
  className?: string;
}

const DIRECTION_STYLES = {
  left: { origin: "right center", rotate: "rotate(-90deg)", horizontal: true },
  right: { origin: "left center", rotate: "rotate(90deg)", horizontal: true },
  down: { origin: "top center", rotate: "rotate(180deg)", horizontal: false },
  up: { origin: "bottom center", rotate: "rotate(0deg)", horizontal: false },
} as const;

/**
 * Classic Spider-Man fan web: single taut silk stem splitting into curved radial
 * spokes with concave scalloped cross-strands, animated as a swift THWIP pull.
 */
export default function SpiderWebFan({ direction, className = "" }: SpiderWebFanProps) {
  const cfg = DIRECTION_STYLES[direction];

  return (
    <motion.div
      style={{
        transformOrigin: cfg.origin,
      }}
      initial={cfg.horizontal ? { scaleX: 1 } : { scaleY: 1 }}
      animate={
        cfg.horizontal
          ? { scaleX: [1, 1.06, 0.58], opacity: [1, 1, 0] }
          : { scaleY: [1, 1.06, 0.58], opacity: [1, 1, 0] }
      }
      transition={{
        scaleX: { duration: 0.72, times: [0, 0.28, 1], ease: [0.22, 1, 0.36, 1] },
        scaleY: { duration: 0.72, times: [0, 0.28, 1], ease: [0.22, 1, 0.36, 1] },
        opacity: { duration: 0.78, times: [0, 0.68, 1], ease: "easeOut" },
      }}
      className={`pointer-events-none select-none ${className}`}
    >
      <svg
        viewBox="0 0 240 300"
        fill="none"
        aria-hidden="true"
        className="w-full h-full overflow-visible"
        style={{
          transform: cfg.rotate,
        }}
      >
        {/* Crisp double-layered stroke (subtle contrast halo + main ink) so it pops on both dark & light themes */}
        <g stroke="var(--panel-bg)" strokeOpacity="0.65" strokeLinecap="round" strokeLinejoin="round">
          <motion.path
            d="M 120 296 Q 118 224 120 152"
            strokeWidth="4.6"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
          />
          {SPOKE_PATHS.map((d, i) => (
            <motion.path
              key={`bg-s-${i}`}
              d={d}
              strokeWidth="4"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.16, delay: 0.1 + i * 0.012, ease: [0.16, 1, 0.3, 1] }}
            />
          ))}
          <motion.path
            d={GUARD_PATH}
            strokeWidth="3.6"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.18, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          />
          {SCALLOP_TIERS.map((tier, tIdx) =>
            tier.map((d, aIdx) => (
              <motion.path
                key={`bg-a-${tIdx}-${aIdx}`}
                d={d}
                strokeWidth="3.4"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.14, delay: 0.16 + tIdx * 0.032, ease: "easeOut" }}
              />
            ))
          )}
        </g>

        {/* Primary crisp comic silk linework */}
        <g stroke="var(--ink)" strokeLinecap="round" strokeLinejoin="round">
          {/* Main taut silk stem */}
          <motion.path
            d="M 120 296 Q 118 224 120 152"
            strokeWidth="2.4"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
          />

          {/* 5 webbed fan spokes */}
          {SPOKE_PATHS.map((d, i) => (
            <motion.path
              key={`s-${i}`}
              d={d}
              strokeWidth="2.1"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.16, delay: 0.1 + i * 0.012, ease: [0.16, 1, 0.3, 1] }}
            />
          ))}

          {/* Signature loose outer guard strand */}
          <motion.path
            d={GUARD_PATH}
            strokeWidth="1.9"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.18, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          />

          {/* Concave scalloped cross-webbing tiers */}
          {SCALLOP_TIERS.map((tier, tIdx) =>
            tier.map((d, aIdx) => (
              <motion.path
                key={`a-${tIdx}-${aIdx}`}
                d={d}
                strokeWidth={tIdx === SCALLOP_TIERS.length - 1 ? "2.1" : "1.8"}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.14, delay: 0.16 + tIdx * 0.032, ease: "easeOut" }}
              />
            ))
          )}
        </g>
      </svg>
    </motion.div>
  );
}
