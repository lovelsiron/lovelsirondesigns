"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const SPIDERVERSE_GLITCH_CSS = `
@keyframes sv-glitch-main {
  0%   { transform: translate(0, 0) skewX(0deg); text-shadow: none; }
  12%  { transform: translate(-4px, 1px) skewX(-9deg) scaleY(1.04); text-shadow: -3px 0 0 #00F0FF, 3px 0 0 #FF007A; }
  25%  { transform: translate(5px, -2px) skewX(11deg) scaleX(1.03); text-shadow: 4px 0 0 #9D00FF, -3px 1px 0 #FFE600; }
  38%  { transform: translate(-7px, 2px) skewX(-14deg) scaleY(0.92); text-shadow: -4px -1px 0 #00F0FF, 4px 1px 0 #FF007A; filter: contrast(1.35); }
  50%  { transform: translate(6px, -1px) skewX(12deg) scaleY(1.08); text-shadow: 3px 0 0 #0066FF, -4px 0 0 #FF007A; }
  64%  { transform: translate(-3px, 2px) skewX(-8deg); text-shadow: -3px 0 0 #FFE600, 3px 0 0 #9D00FF; }
  78%  { transform: translate(3px, -1px) skewX(5deg); text-shadow: 2px 0 0 #00F0FF, -2px 0 0 #FF007A; }
  90%  { transform: translate(-1px, 0) skewX(-2deg); text-shadow: none; }
  100% { transform: translate(0, 0) skewX(0deg); text-shadow: none; }
}

@keyframes sv-glitch-slice-top {
  0%   { opacity: 0; transform: translate(0, 0); }
  10%  { opacity: 0.96; transform: translate(-11px, -2px) skewX(-12deg); }
  26%  { opacity: 0.92; transform: translate(12px, 1px) skewX(10deg); }
  44%  { opacity: 1; transform: translate(-15px, -3px) skewX(-16deg); }
  60%  { opacity: 0.88; transform: translate(9px, 1px) skewX(8deg); }
  78%  { opacity: 0.65; transform: translate(-5px, 0); }
  100% { opacity: 0; transform: translate(0, 0); }
}

@keyframes sv-glitch-slice-mid {
  0%   { opacity: 0; transform: translate(0, 0); }
  14%  { opacity: 0.96; transform: translate(12px, 1px) skewX(14deg); }
  32%  { opacity: 1; transform: translate(-13px, -1px) skewX(-14deg); }
  48%  { opacity: 0.96; transform: translate(16px, 2px) skewX(18deg); }
  66%  { opacity: 0.8; transform: translate(-8px, 0) skewX(-6deg); }
  84%  { opacity: 0.45; transform: translate(4px, 0); }
  100% { opacity: 0; transform: translate(0, 0); }
}

@keyframes sv-glitch-slice-bot {
  0%   { opacity: 0; transform: translate(0, 0); }
  16%  { opacity: 0.92; transform: translate(-9px, 2px) skewX(10deg); }
  36%  { opacity: 1; transform: translate(12px, -2px) skewX(-12deg); }
  52%  { opacity: 0.92; transform: translate(-13px, 2px) skewX(15deg); }
  72%  { opacity: 0.68; transform: translate(6px, -1px); }
  88%  { opacity: 0.38; transform: translate(-3px, 0); }
  100% { opacity: 0; transform: translate(0, 0); }
}

@keyframes sv-glitch-bar-a {
  0%, 100% { opacity: 0; transform: scaleX(0); }
  18% { opacity: 0.95; transform: translateY(-7px) scaleX(1.06); }
  42% { opacity: 0.9; transform: translateY(4px) scaleX(0.92); }
  65% { opacity: 0.85; transform: translateY(-3px) scaleX(1.04); }
  85% { opacity: 0; transform: scaleX(0.4); }
}

@keyframes sv-glitch-bar-b {
  0%, 100% { opacity: 0; transform: scaleX(0); }
  22% { opacity: 0.9; transform: translateY(6px) scaleX(0.96); }
  48% { opacity: 0.95; transform: translateY(-5px) scaleX(1.08); }
  72% { opacity: 0.75; transform: translateY(3px) scaleX(0.88); }
  90% { opacity: 0; transform: scaleX(0.3); }
}

.sv-glitch-main {
  animation: sv-glitch-main 440ms steps(1, end) both;
}
.sv-glitch-slice-top {
  clip-path: inset(0 0 58% 0);
  animation: sv-glitch-slice-top 440ms steps(1, end) both;
}
.sv-glitch-slice-mid {
  clip-path: inset(34% 0 32% 0);
  animation: sv-glitch-slice-mid 440ms steps(1, end) both;
}
.sv-glitch-slice-bot {
  clip-path: inset(62% 0 0 0);
  animation: sv-glitch-slice-bot 440ms steps(1, end) both;
}
.sv-glitch-bar-a {
  animation: sv-glitch-bar-a 440ms steps(1, end) both;
}
.sv-glitch-bar-b {
  animation: sv-glitch-bar-b 440ms steps(1, end) both;
}
`;

interface SpiderVerseGlitchWordProps {
  words: readonly string[];
  intervalMs?: number;
  active?: boolean;
  lockWidth?: boolean;
  className?: string;
}

export function SpiderVerseGlitchWord({
  words,
  intervalMs = 2500,
  active = true,
  lockWidth = false,
  className = "text-[#E4062F]",
}: SpiderVerseGlitchWordProps) {
  const [wordIdx, setWordIdx] = useState(0);
  const [isGlitching, setIsGlitching] = useState(false);
  const [glitchRun, setGlitchRun] = useState(0);

  useEffect(() => {
    if (!active || words.length <= 1) return;
    let swapTimer: number | null = null;
    let endTimer: number | null = null;

    const triggerGlitch = () => {
      setIsGlitching(true);
      setGlitchRun((n) => n + 1);

      swapTimer = window.setTimeout(() => {
        setWordIdx((prev) => (prev + 1) % words.length);
      }, 190);

      endTimer = window.setTimeout(() => {
        setIsGlitching(false);
      }, 450);
    };

    const intervalId = window.setInterval(triggerGlitch, intervalMs);
    return () => {
      window.clearInterval(intervalId);
      if (swapTimer !== null) window.clearTimeout(swapTimer);
      if (endTimer !== null) window.clearTimeout(endTimer);
    };
  }, [active, words, intervalMs]);

  const word = words[wordIdx % words.length] ?? "";
  const longestWord = words.reduce(
    (longest, candidate) =>
      candidate.length > longest.length ? candidate : longest,
    words[0] ?? ""
  );

  const wordBody = (
    <span className="relative inline-block isolate">
      {/* Main word — sharp stepped dimensional jitter with Spider-Verse chromatic split */}
      <span
        key={isGlitching ? `main-${glitchRun}` : "main-rest"}
        className={`relative z-10 inline-block ${className} ${
          isGlitching ? "sv-glitch-main" : ""
        }`}
      >
        {word}
      </span>

      {/* Spider-Verse wrong-dimension chromatic slice layers */}
      {isGlitching && (
        <>
          <span
            key={`top-${glitchRun}`}
            aria-hidden="true"
            style={{ textShadow: "2px 0 0 #0066FF" }}
            className="sv-glitch-slice-top pointer-events-none absolute inset-0 z-20 text-[#00F0FF] select-none"
          >
            {word}
          </span>

          <span
            key={`mid-${glitchRun}`}
            aria-hidden="true"
            style={{ textShadow: "-2px 0 0 #FFE600" }}
            className="sv-glitch-slice-mid pointer-events-none absolute inset-0 z-20 text-[#FF007A] select-none"
          >
            {word}
          </span>

          <span
            key={`bot-${glitchRun}`}
            aria-hidden="true"
            style={{ textShadow: "2px 0 0 #00F0FF" }}
            className="sv-glitch-slice-bot pointer-events-none absolute inset-0 z-20 text-[#9D00FF] select-none"
          >
            {word}
          </span>

          <span
            key={`bar-a-${glitchRun}`}
            aria-hidden="true"
            className="sv-glitch-bar-a pointer-events-none absolute inset-x-0 top-[44%] z-30 h-[3px] bg-[#00F0FF]"
          />
          <span
            key={`bar-b-${glitchRun}`}
            aria-hidden="true"
            className="sv-glitch-bar-b pointer-events-none absolute inset-x-0 top-[60%] z-30 h-[2.5px] bg-[#FF007A]"
          />
        </>
      )}
    </span>
  );

  if (lockWidth) {
    return (
      <span className="relative inline-grid align-baseline text-left whitespace-nowrap">
        <style>{SPIDERVERSE_GLITCH_CSS}</style>
        <span
          aria-hidden="true"
          className="invisible pointer-events-none select-none col-start-1 row-start-1"
        >
          {longestWord}
        </span>
        <span className="col-start-1 row-start-1 justify-self-start w-fit">
          {wordBody}
        </span>
      </span>
    );
  }

  return (
    <span className="relative inline-block align-baseline">
      <style>{SPIDERVERSE_GLITCH_CSS}</style>
      {wordBody}
    </span>
  );
}

type ShapeKind =
  | "circle"
  | "square"
  | "triangle"
  | "pill"
  | "diamond"
  | "hex"
  | "ring";
type MorphStage = "shapesA" | "shapesB" | "word";

const SHAPE_LETTER_SPECS: {
  char: string;
  shapeA: ShapeKind;
  shapeB: ShapeKind;
  primaryIsAccent: boolean;
}[] = [
  { char: "s", shapeA: "circle", shapeB: "diamond", primaryIsAccent: true },
  { char: "h", shapeA: "square", shapeB: "circle", primaryIsAccent: false },
  { char: "a", shapeA: "triangle", shapeB: "hex", primaryIsAccent: true },
  { char: "p", shapeA: "pill", shapeB: "triangle", primaryIsAccent: false },
  { char: "e", shapeA: "diamond", shapeB: "ring", primaryIsAccent: true },
];

const STAGE_DURATIONS: Record<MorphStage, number> = {
  shapesA: 820,
  shapesB: 820,
  word: 2500,
};

const NEXT_STAGE: Record<MorphStage, MorphStage> = {
  shapesA: "shapesB",
  shapesB: "word",
  word: "shapesA",
};

function GeometricPrimitive({ kind, color }: { kind: ShapeKind; color: string }) {
  return (
    <svg viewBox="0 0 24 24" className="w-[0.72em] h-[0.72em] overflow-visible">
      {kind === "circle" && <circle cx="12" cy="12" r="9.5" fill={color} />}
      {kind === "square" && (
        <rect x="4" y="2.5" width="16" height="19" rx="2.5" fill={color} />
      )}
      {kind === "triangle" && (
        <polygon points="12,2.5 22,20.5 2,20.5" fill={color} />
      )}
      {kind === "pill" && (
        <rect x="3" y="4.5" width="18" height="15" rx="7.5" fill={color} />
      )}
      {kind === "diamond" && (
        <polygon points="12,2 22,12 12,22 2,12" fill={color} />
      )}
      {kind === "hex" && (
        <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill={color} />
      )}
      {kind === "ring" && (
        <circle
          cx="12"
          cy="12"
          r="8"
          fill="none"
          stroke={color}
          strokeWidth="4"
        />
      )}
    </svg>
  );
}

interface MorphingShapeWordProps {
  inkColor?: string;
  accentColor?: string;
  uppercase?: boolean;
}

/** Continuously loops: geometric shapes -> warp to second shape set -> morph into "shape" -> repeat */
export function MorphingShapeWord({
  inkColor = "var(--ink)",
  accentColor = "#E4062F",
  uppercase = false,
}: MorphingShapeWordProps) {
  const [stage, setStage] = useState<MorphStage>("shapesA");

  useEffect(() => {
    const id = window.setTimeout(() => {
      setStage(NEXT_STAGE[stage]);
    }, STAGE_DURATIONS[stage]);
    return () => window.clearTimeout(id);
  }, [stage]);

  const isShapes = stage !== "word";

  return (
    <span
      onMouseEnter={() => {
        if (stage === "word") setStage("shapesA");
      }}
      aria-label="shape"
      className="relative inline-flex items-baseline cursor-default select-none"
    >
      {/* Subtle vector selection frame while geometric shapes warp and transform */}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{
          opacity: isShapes ? 1 : 0,
          scaleX: stage === "shapesB" ? 1.03 : 1,
          scaleY: stage === "shapesB" ? 0.96 : 1,
        }}
        transition={{ type: "spring", stiffness: 280, damping: 20 }}
        className="pointer-events-none absolute -inset-x-1.5 -inset-y-1 border border-dashed border-[#E4062F]/55"
      >
        <span className="absolute -top-[3px] -left-[3px] h-[5px] w-[5px] bg-[#E4062F]" />
        <span className="absolute -top-[3px] -right-[3px] h-[5px] w-[5px] bg-[#E4062F]" />
        <span className="absolute -bottom-[3px] -left-[3px] h-[5px] w-[5px] bg-[#E4062F]" />
        <span className="absolute -bottom-[3px] -right-[3px] h-[5px] w-[5px] bg-[#E4062F]" />
      </motion.span>

      {SHAPE_LETTER_SPECS.map((item, idx) => {
        const colorA = item.primaryIsAccent ? accentColor : inkColor;
        const colorB = item.primaryIsAccent ? inkColor : accentColor;
        const displayChar = uppercase ? item.char.toUpperCase() : item.char;

        return (
          <span
            key={`${item.char}-${idx}`}
            aria-hidden="true"
            className="relative inline-flex items-center justify-center"
          >
            {/* Shape Set A */}
            <motion.span
              initial={false}
              animate={
                stage === "shapesA"
                  ? { opacity: 1, scale: 1, rotate: 0, skewX: 0 }
                  : { opacity: 0, scale: 0.25, rotate: 60, skewX: -12 }
              }
              transition={{
                type: "spring",
                stiffness: 320,
                damping: 20,
                delay: idx * 0.045,
              }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <GeometricPrimitive kind={item.shapeA} color={colorA} />
            </motion.span>

            {/* Shape Set B */}
            <motion.span
              initial={false}
              animate={
                stage === "shapesB"
                  ? { opacity: 1, scale: 1, rotate: 0, skewX: 0 }
                  : stage === "shapesA"
                    ? { opacity: 0, scale: 0.25, rotate: -60, skewX: 12 }
                    : { opacity: 0, scale: 0.15, rotate: 85, skewX: -10 }
              }
              transition={{
                type: "spring",
                stiffness: 320,
                damping: 20,
                delay: idx * 0.045,
              }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <GeometricPrimitive kind={item.shapeB} color={colorB} />
            </motion.span>

            {/* Actual typographic letter emerging from the warped shapes */}
            <motion.span
              initial={false}
              animate={
                stage === "word"
                  ? { opacity: 1, scale: 1, y: 0, rotate: 0 }
                  : { opacity: 0, scale: 0.25, y: 5, rotate: -16 }
              }
              transition={{
                type: "spring",
                stiffness: 340,
                damping: 22,
                delay: stage === "word" ? idx * 0.055 + 0.04 : idx * 0.03,
              }}
              className="inline-block"
            >
              {displayChar}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}
