"use client";

import { motion } from "framer-motion";

type Pt = [number, number];
type QuadCurve = [Pt, Pt, Pt];

const HUB: Pt = [120, 148];

// Vertical reference geometry (viewBox 0 0 240 300): stem starts flush at y=298, fan tips reach flush to y=6
const STEM_CURVE: QuadCurve = [[120, 298], [118, 224], HUB];

const FAN_SPOKES: QuadCurve[] = [
  [HUB, [74, 118], [14, 102]],
  [HUB, [82, 98], [36, 54]],
  [HUB, [100, 84], [76, 20]],
  [HUB, [125, 76], [130, 6]],
  [HUB, [154, 80], [192, 12]],
];

const OUTER_GUARD_STRAND: QuadCurve = [[120, 138], [162, 78], [224, 42]];

function quadPoint([p0, p1, p2]: QuadCurve, t: number): Pt {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
  ];
}

function fmtPt([x, y]: Pt, horizontal: boolean): string {
  return horizontal ? `${y.toFixed(1)} ${x.toFixed(1)}` : `${x.toFixed(1)} ${y.toFixed(1)}`;
}

function toQuadPath(curve: QuadCurve, horizontal: boolean): string {
  return `M ${fmtPt(curve[0], horizontal)} Q ${fmtPt(curve[1], horizontal)} ${fmtPt(curve[2], horizontal)}`;
}

const ARC_TIERS = [0.27, 0.47, 0.67, 0.87];

function buildWebPaths(horizontal: boolean) {
  const stem = toQuadPath(STEM_CURVE, horizontal);
  const spokes = FAN_SPOKES.map((c) => toQuadPath(c, horizontal));
  const guard = toQuadPath(OUTER_GUARD_STRAND, horizontal);
  const tiers: string[][] = ARC_TIERS.map((t) => {
    const arcs: string[] = [];
    for (let i = 0; i < FAN_SPOKES.length - 1; i++) {
      const a = quadPoint(FAN_SPOKES[i], t);
      const b = quadPoint(FAN_SPOKES[i + 1], t);
      const midX = (a[0] + b[0]) / 2;
      const midY = (a[1] + b[1]) / 2;
      const pull = 0.2;
      const ctrl: Pt = [
        midX + (HUB[0] - midX) * pull,
        midY + (HUB[1] - midY) * pull,
      ];
      arcs.push(
        `M ${fmtPt(a, horizontal)} Q ${fmtPt(ctrl, horizontal)} ${fmtPt(b, horizontal)}`
      );
    }
    return arcs;
  });
  return { stem, spokes, guard, tiers };
}

const VERTICAL_PATHS = buildWebPaths(false);
const HORIZONTAL_PATHS = buildWebPaths(true);

interface SpiderWebFanProps {
  /** Direction the fan shoots toward */
  direction: "left" | "right" | "down" | "up";
  /** Optional total pull duration in seconds (default 0.72) */
  duration?: number;
  className?: string;
}

const DIRECTION_CONFIG = {
  // Horizontal transposed paths naturally point LEFT (stem at x=298 -> tips at x=6)
  left: { horizontal: true, origin: "right center", flip: "none" },
  right: { horizontal: true, origin: "left center", flip: "scaleX(-1)" },
  // Vertical paths naturally point UP (stem at y=298 -> tips at y=6)
  up: { horizontal: false, origin: "bottom center", flip: "none" },
  down: { horizontal: false, origin: "top center", flip: "scaleY(-1)" },
} as const;

/**
 * Classic Spider-Man fan web with exact edge-to-edge native orientation:
 * stem starts flush on the launch edge and scalloped fan tips grip flush on the target object's edge.
 */
export default function SpiderWebFan({
  direction,
  duration = 0.72,
  className = "",
}: SpiderWebFanProps) {
  const cfg = DIRECTION_CONFIG[direction];
  const paths = cfg.horizontal ? HORIZONTAL_PATHS : VERTICAL_PATHS;

  return (
    <motion.div
      style={{
        transformOrigin: cfg.origin,
        willChange: "transform, opacity",
      }}
      initial={cfg.horizontal ? { scaleX: 1 } : { scaleY: 1 }}
      animate={
        cfg.horizontal
          ? { scaleX: [1, 1.05, 0.64], opacity: [1, 1, 0] }
          : { scaleY: [1, 1.05, 0.64], opacity: [1, 1, 0] }
      }
      transition={{
        scaleX: { duration: duration * 0.94, times: [0, 0.28, 1], ease: [0.22, 1, 0.36, 1] },
        scaleY: { duration: duration * 0.94, times: [0, 0.28, 1], ease: [0.22, 1, 0.36, 1] },
        opacity: { duration, times: [0, 0.68, 1], ease: [0.22, 1, 0.36, 1] },
      }}
      className={`pointer-events-none select-none ${className}`}
    >
      <svg
        viewBox={cfg.horizontal ? "0 0 300 240" : "0 0 240 300"}
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        className="w-full h-full overflow-visible"
        style={{ transform: cfg.flip }}
      >
        {/* Subtle contrast halo so silk stays crisp over both dark and light backgrounds */}
        <g stroke="var(--panel-bg)" strokeOpacity="0.65" strokeLinecap="round" strokeLinejoin="round">
          <motion.path
            d={paths.stem}
            strokeWidth="4.6"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
          />
          {paths.spokes.map((d, i) => (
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
            d={paths.guard}
            strokeWidth="3.6"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.18, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          />
          {paths.tiers.map((tier, tIdx) =>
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
          <motion.path
            d={paths.stem}
            strokeWidth="2.4"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
          />
          {paths.spokes.map((d, i) => (
            <motion.path
              key={`s-${i}`}
              d={d}
              strokeWidth="2.1"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.16, delay: 0.1 + i * 0.012, ease: [0.16, 1, 0.3, 1] }}
            />
          ))}
          <motion.path
            d={paths.guard}
            strokeWidth="1.9"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.18, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          />
          {paths.tiers.map((tier, tIdx) =>
            tier.map((d, aIdx) => (
              <motion.path
                key={`a-${tIdx}-${aIdx}`}
                d={d}
                strokeWidth={tIdx === paths.tiers.length - 1 ? "2.1" : "1.8"}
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
