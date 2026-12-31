"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface HexRingSpec {
  id: number;
  initialScale: number;
  targetScale: number;
  startRotate: number;
  endRotate: number;
  strokeWidth: number;
  bandOpacity: number;
  delay: number;
}

const HEX_RINGS: HexRingSpec[] = [
  {
    id: 0,
    initialScale: 0.72,
    targetScale: 3.1,
    startRotate: -10,
    endRotate: 22,
    strokeWidth: 22,
    bandOpacity: 0.92,
    delay: 0,
  },
  {
    id: 1,
    initialScale: 0.52,
    targetScale: 2.55,
    startRotate: 14,
    endRotate: -18,
    strokeWidth: 19,
    bandOpacity: 0.8,
    delay: 0.08,
  },
  {
    id: 2,
    initialScale: 0.34,
    targetScale: 2.1,
    startRotate: -20,
    endRotate: 16,
    strokeWidth: 16,
    bandOpacity: 0.72,
    delay: 0.16,
  },
  {
    id: 3,
    initialScale: 0.2,
    targetScale: 1.75,
    startRotate: 8,
    endRotate: -24,
    strokeWidth: 13,
    bandOpacity: 0.65,
    delay: 0.25,
  },
  {
    id: 4,
    initialScale: 0.1,
    targetScale: 1.45,
    startRotate: -14,
    endRotate: 28,
    strokeWidth: 10,
    bandOpacity: 0.58,
    delay: 0.34,
  },
  {
    id: 5,
    initialScale: 0.04,
    targetScale: 1.15,
    startRotate: 22,
    endRotate: -14,
    strokeWidth: 8,
    bandOpacity: 0.5,
    delay: 0.44,
  },
];

// Tapered radial energy streaks shooting outward like the Spider-Verse portal reference
const ENERGY_STREAKS = [
  { angle: -22, length: 42, delay: 0.05 },
  { angle: 18, length: 36, delay: 0.14 },
  { angle: 156, length: 44, delay: 0.09 },
  { angle: 198, length: 38, delay: 0.2 },
  { angle: -138, length: 34, delay: 0.12 },
  { angle: 44, length: 30, delay: 0.24 },
  { angle: -64, length: 32, delay: 0.18 },
  { angle: 122, length: 35, delay: 0.16 },
];

// Crisp regular hexagon path centered at (200, 200), radius 155
const HEX_POINTS = "200,45 334,122.5 334,277.5 200,355 66,277.5 66,122.5";

// Precomputed rounded coordinates so SSR & browser floating-point trigonometry match 100%
const WEB_RAYS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i * 20 * Math.PI) / 180;
  return {
    x2: (500 + Math.cos(angle) * 520).toFixed(2),
    y2: (500 + Math.sin(angle) * 520).toFixed(2),
    major: i % 3 === 0,
  };
});

const WEB_RINGS = [160, 260, 360, 460].map((r, idx) => ({
  r,
  points: Array.from({ length: 12 }, (_, k) => {
    const a = ((k * 30 + idx * 9) * Math.PI) / 180;
    return `${(500 + Math.cos(a) * r).toFixed(2)},${(500 + Math.sin(a) * r).toFixed(2)}`;
  }).join(" "),
}));

interface SpiderVersePortalLoaderProps {
  onComplete?: () => void;
}

export default function SpiderVersePortalLoader({
  onComplete,
}: SpiderVersePortalLoaderProps) {
  const [phase, setPhase] = useState<"portal" | "burst" | "done">("portal");

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const quickTimer = window.setTimeout(() => {
        setPhase("done");
        onComplete?.();
      }, 350);
      return () => window.clearTimeout(quickTimer);
    }

    // ~1.45s dimensional tunnel fly-through -> ~0.55s portal burst reveal = 2.0s total
    const burstTimer = window.setTimeout(() => {
      setPhase("burst");
    }, 1450);

    const doneTimer = window.setTimeout(() => {
      setPhase("done");
      onComplete?.();
    }, 2000);

    return () => {
      window.clearTimeout(burstTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div
          key="spiderverse-portal-loader"
          role="status"
          aria-label="Loading portfolio"
          initial={{ opacity: 1 }}
          animate={{
            opacity: phase === "burst" ? 0 : 1,
            scale: phase === "burst" ? 1.18 : 1,
          }}
          exit={{ opacity: 0 }}
          transition={{
            duration: 0.55,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            backgroundColor: "var(--background)",
            color: "var(--ink)",
          }}
          className="fixed inset-0 z-[200] overflow-hidden flex items-center justify-center select-none pointer-events-auto"
        >
          {/* Monochrome Comic Halftone Dot Field */}
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                "radial-gradient(currentColor 1.25px, transparent 1.25px)",
              backgroundSize: "14px 14px",
            }}
            className="pointer-events-none absolute inset-0 opacity-[0.09]"
          />

          {/* Subtle Scanline Tunnel Overlay (matches horizontal line sheen in reference) */}
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                "repeating-linear-gradient(166deg, currentColor 0px, currentColor 1px, transparent 1px, transparent 5px)",
            }}
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
          />

          {/* Spider-Web Geometric Mesh behind the hexagonal portal */}
          <motion.svg
            viewBox="0 0 1000 1000"
            aria-hidden="true"
            initial={{ scale: 0.9, rotate: 0, opacity: 0.2 }}
            animate={{ scale: 1.35, rotate: 14, opacity: 0.28 }}
            transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute w-[150vmax] h-[150vmax] text-[var(--ink)]"
          >
            {/* Crisscrossing web threads */}
            {WEB_RAYS.map((ray, i) => (
              <line
                key={`ray-${i}`}
                x1="500"
                y1="500"
                x2={ray.x2}
                y2={ray.y2}
                stroke="currentColor"
                strokeOpacity={ray.major ? "0.42" : "0.18"}
                strokeWidth={ray.major ? "1.6" : "0.9"}
              />
            ))}
            {/* Geometric spider-web rings */}
            {WEB_RINGS.map((ring) => (
              <polygon
                key={`mesh-${ring.r}`}
                points={ring.points}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth="1.1"
              />
            ))}
          </motion.svg>

          {/* Radial Tapered Monochrome Energy Streaks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            {ENERGY_STREAKS.map((streak, i) => (
              <div
                key={`streak-${i}`}
                style={{ transform: `rotate(${streak.angle}deg)` }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <motion.div
                  initial={{ x: "18vmax", scaleX: 0.25, opacity: 0 }}
                  animate={{
                    x: ["18vmax", "48vmax"],
                    scaleX: [0.3, 1.35, 0.8],
                    opacity: [0, 0.95, 0],
                  }}
                  transition={{
                    duration: 1.15,
                    delay: streak.delay,
                    repeat: 1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{
                    width: `${streak.length}vmax`,
                    background:
                      "linear-gradient(90deg, transparent 0%, currentColor 65%, transparent 100%)",
                  }}
                  className="h-[3px] sm:h-[4px] rounded-full"
                />
              </div>
            ))}
          </div>

          {/* NESTED SPIDER-VERSE HEXAGONAL PORTAL RINGS (Monochrome Black & White) */}
          <div className="relative flex items-center justify-center w-[min(92vw,92vh)] h-[min(92vw,92vh)]">
            {HEX_RINGS.map((ring) => (
              <motion.svg
                key={ring.id}
                viewBox="0 0 400 400"
                aria-hidden="true"
                initial={{
                  scale: ring.initialScale,
                  rotate: ring.startRotate,
                  opacity: 0,
                }}
                animate={
                  phase === "burst"
                    ? {
                        scale: ring.targetScale * 1.9,
                        rotate: ring.endRotate + 18,
                        opacity: 0,
                      }
                    : {
                        scale: [ring.initialScale, ring.targetScale],
                        rotate: [ring.startRotate, ring.endRotate],
                        opacity: [0, ring.bandOpacity, ring.bandOpacity, 0.2],
                      }
                }
                transition={{
                  duration: phase === "burst" ? 0.5 : 1.55,
                  delay: phase === "burst" ? 0 : ring.delay,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ willChange: "transform, opacity" }}
                className="pointer-events-none absolute inset-0 w-full h-full overflow-visible text-[var(--ink)]"
              >
                {/* Wide translucent monochrome hexagonal portal frame */}
                <polygon
                  points={HEX_POINTS}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.22"
                  strokeWidth={ring.strokeWidth * 1.55}
                  strokeLinejoin="miter"
                />
                {/* Main crisp hexagonal band */}
                <polygon
                  points={HEX_POINTS}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity={ring.bandOpacity}
                  strokeWidth={ring.strokeWidth}
                  strokeLinejoin="miter"
                />
                {/* Contrasting inner cutout hairline for layered Spider-Verse frame bevel */}
                <polygon
                  points={HEX_POINTS}
                  fill="none"
                  stroke="var(--background)"
                  strokeOpacity="0.55"
                  strokeWidth={Math.max(2, ring.strokeWidth * 0.22)}
                  strokeLinejoin="miter"
                />
                {/* Subtle offset comic double-outline glitch frame */}
                <polygon
                  points={HEX_POINTS}
                  transform="translate(4 -3) scale(0.985)"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                  strokeDasharray="24 14"
                />
              </motion.svg>
            ))}

            {/* Center Brand-Red Lovel Logo */}
            <motion.div
              initial={{ scale: 0.72, opacity: 0 }}
              animate={
                phase === "burst"
                  ? { scale: 2.2, opacity: 0 }
                  : { scale: [0.72, 1.04, 1], opacity: [0, 1, 1] }
              }
              transition={{
                duration: phase === "burst" ? 0.45 : 0.75,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="pointer-events-none relative z-20 flex items-center justify-center text-[#E4062F]"
            >
              <svg
                viewBox="0 0 84 26"
                fill="none"
                aria-label="lovel"
                className="w-32 sm:w-44 md:w-52 h-auto drop-shadow-[0_0_24px_var(--background)]"
              >
                <path
                  d="M0 15.6V0H5.22908V15.6C5.22908 17.0352 5.73912 18.2608 6.7608 19.2768C7.78249 20.2928 9.01494 20.8 10.4582 20.8V26C9.06964 26 7.73422 25.736 6.4551 25.208C5.17438 24.68 4.0449 23.928 3.06505 22.9536C2.0852 21.9792 1.32899 20.8544 0.798039 19.5824C0.267086 18.3104 0.00160895 16.9824 0.00160895 15.6016L0 15.6Z"
                  fill="currentColor"
                />
                <path
                  d="M21.2139 25.9999C19.8254 25.9999 18.4899 25.7359 17.2108 25.2079C15.9301 24.6799 14.8006 23.9279 13.8208 22.9535C12.8409 21.9791 12.0847 20.8543 11.5538 19.5823C11.0228 18.3103 10.7573 16.9823 10.7573 15.6015C10.7573 14.2207 11.0228 12.8927 11.5538 11.6207C12.0847 10.3487 12.8409 9.22393 13.8208 8.24953C14.8006 7.27513 15.9317 6.52313 17.2108 5.99513C18.4899 5.46713 19.8254 5.20312 21.2139 5.20312C22.6024 5.20312 23.9378 5.46713 25.2169 5.99513C26.4961 6.52313 27.6272 7.27513 28.607 8.24953C29.5869 9.22393 30.3431 10.3487 30.874 11.6207C31.405 12.8943 31.6704 14.2207 31.6704 15.6015C31.6704 16.9823 31.405 18.3103 30.874 19.5823C30.3431 20.8559 29.5869 21.9791 28.607 22.9535C27.6272 23.9279 26.4961 24.6799 25.2169 25.2079C23.9362 25.7359 22.6024 25.9999 21.2139 25.9999ZM21.2139 20.7999C22.6571 20.7999 23.8896 20.2927 24.9112 19.2767C25.9329 18.2607 26.443 17.0351 26.443 15.5999C26.443 14.1647 25.9329 12.9391 24.9112 11.9231C23.8896 10.9071 22.6571 10.3999 21.2139 10.3999C19.7707 10.3999 18.5382 10.9071 17.5165 11.9231C16.4948 12.9391 15.9848 14.1647 15.9848 15.5999C15.9848 17.0351 16.4948 18.2607 17.5165 19.2767C18.5382 20.2927 19.7707 20.7999 21.2139 20.7999Z"
                  fill="currentColor"
                />
                <path
                  d="M30.3979 5.19995H36.2803L40.8561 14.9504L45.432 5.19995H51.3143L40.8561 26L30.3979 5.19995Z"
                  fill="currentColor"
                />
                <path
                  d="M63.97 11.8623C63.003 10.8879 61.8591 10.3999 60.5381 10.3999C59.0949 10.3999 57.8624 10.9071 56.8407 11.9231C55.8191 12.9391 55.309 14.1647 55.309 15.5999C55.309 17.0351 55.8191 18.2607 56.8407 19.2767C57.8624 20.2927 59.0949 20.7999 60.5381 20.7999C61.9813 20.7999 63.2138 20.2927 64.2355 19.2767C64.5492 18.9647 64.8147 18.6335 65.0319 18.2815L69.5048 20.9423C69.0687 21.6735 68.5442 22.3439 67.9312 22.9535C66.9514 23.9279 65.8203 24.6799 64.5412 25.2079C63.2604 25.7359 61.9266 25.9999 60.5381 25.9999C59.1496 25.9999 57.8142 25.7359 56.535 25.2079C55.2543 24.6799 54.1248 23.9279 53.145 22.9535C52.1651 21.9791 51.4089 20.8543 50.878 19.5823C50.347 18.3103 50.0815 16.9823 50.0815 15.6015C50.0815 14.2207 50.347 12.8927 50.878 11.6207C51.4089 10.3487 52.1651 9.22393 53.145 8.24953C54.1248 7.27513 55.2559 6.52313 56.535 5.99513C57.8142 5.46713 59.1496 5.20312 60.5381 5.20312C61.9266 5.20312 63.2621 5.46713 64.5412 5.99513C65.8203 6.52313 66.9514 7.27513 67.9312 8.24953C68.9111 9.22393 69.6673 10.3487 70.1982 11.6207C70.6745 12.7711 70.94 13.9631 70.9947 15.1951L59.2703 18.7503L57.8817 13.7327L63.9684 11.8639L63.97 11.8623Z"
                  fill="currentColor"
                />
                <path
                  d="M73.542 15.6V0H78.7711V15.6C78.7711 17.0352 79.2811 18.2608 80.3028 19.2768C81.3245 20.2928 82.5569 20.8 84.0002 20.8V26C82.6116 26 81.2762 25.736 79.9971 25.208C78.7164 24.68 77.5869 23.928 76.607 22.9536C75.6272 21.9792 74.871 20.8544 74.34 19.5824C73.8091 18.3104 73.5436 16.9824 73.5436 15.6016L73.542 15.6Z"
                  fill="currentColor"
                />
              </svg>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
