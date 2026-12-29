"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { VinylRecord } from "@/data/records";

interface VinylShelfProps {
  records: VinylRecord[];
  activeId: VinylRecord["id"] | null;
  draggingId: VinylRecord["id"] | null;
  onSelect: (record: VinylRecord) => void;
  onPointerStart: (record: VinylRecord, e: React.PointerEvent<HTMLButtonElement>) => void;
  didDragRef: React.MutableRefObject<boolean>;
}

/** Black vinyl disc matching the Turntable platter disc 1:1 */
export function VinylPeekDisc({
  accent,
  cover,
}: {
  accent: string;
  cover?: string;
}) {
  return (
    <div
      className="relative w-full h-full rounded-full drop-shadow-[0_14px_26px_rgba(0,0,0,0.45)]"
      style={{ backgroundColor: "var(--vinyl-black)" }}
    >
      {/* Concentric groove rings + subtle highlight arcs */}
      <svg viewBox="0 0 412 412" aria-hidden="true" className="absolute inset-0 w-full h-full">
        <circle cx="206" cy="206" r="180" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2.8" />
        <circle cx="206" cy="206" r="150" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2.5" />
        <circle cx="206" cy="206" r="120" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="2.2" />
        <path
          d="M206 26 A180 180 0 0 1 290 48"
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M206 386 A180 180 0 0 1 122 364"
          fill="none"
          stroke="rgba(255,255,255,0.13)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      {/* Center Label (exact 36.89% ratio matching Turntable) */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full overflow-hidden flex items-center justify-center"
        style={{
          width: "36.89%",
          height: "36.89%",
          backgroundColor: accent,
        }}
      >
        {cover && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} alt="" className="w-full h-full object-cover" draggable={false} />
            <div className="pointer-events-none absolute inset-0 rounded-full ring-[4px] ring-inset ring-[#E4062F]/85" />
          </>
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[14%] left-1/2 -translate-x-1/2 h-[6%] w-[6%] rounded-full bg-white/85"
        />
      </div>

      {/* Tilted bowtie sheen + dead-wax band */}
      <svg viewBox="0 0 412 412" aria-hidden="true" className="pointer-events-none absolute inset-0 w-full h-full rounded-full">
        <g transform="rotate(13 206 206)">
          <path d="M206 206 L136 8 A206 206 0 0 1 276 8 Z" fill="#ffffff" fillOpacity="0.09" />
          <path d="M206 206 L168 3 A206 206 0 0 1 244 3 Z" fill="#ffffff" fillOpacity="0.065" />
          <path d="M206 206 L276 404 A206 206 0 0 1 136 404 Z" fill="#ffffff" fillOpacity="0.09" />
          <path d="M206 206 L244 409 A206 206 0 0 1 168 409 Z" fill="#ffffff" fillOpacity="0.065" />
        </g>
        <circle cx="206" cy="206" r="89" fill="none" stroke="var(--vinyl-deadwax)" strokeWidth="26" />
      </svg>

      {/* Center spindle hole */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#161616]/45"
        style={{ width: "5.2%", height: "5.2%", marginTop: "1%" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
        style={{ width: "4.4%", height: "4.4%" }}
      />
    </div>
  );
}

/** Clean monochrome vinyl disc center label accents */
const SLEEVE_ACCENTS = ["#E4062F", "#161616", "#2B2B2B", "#E4062F"] as const;

type ShapeKind = "circle" | "square" | "triangle" | "pill" | "diamond" | "hex" | "ring";
type MorphStage = "shapesA" | "shapesB" | "word";

const SHAPE_LETTERS: {
  char: string;
  shapeA: ShapeKind;
  shapeB: ShapeKind;
  colorA: string;
  colorB: string;
}[] = [
  { char: "s", shapeA: "circle", shapeB: "diamond", colorA: "#E4062F", colorB: "var(--ink)" },
  { char: "h", shapeA: "square", shapeB: "circle", colorA: "var(--ink)", colorB: "#E4062F" },
  { char: "a", shapeA: "triangle", shapeB: "hex", colorA: "#E4062F", colorB: "var(--ink)" },
  { char: "p", shapeA: "pill", shapeB: "triangle", colorA: "var(--ink)", colorB: "#E4062F" },
  { char: "e", shapeA: "diamond", shapeB: "ring", colorA: "#E4062F", colorB: "var(--ink)" },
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
      {kind === "square" && <rect x="4" y="2.5" width="16" height="19" rx="2.5" fill={color} />}
      {kind === "triangle" && <polygon points="12,2.5 22,20.5 2,20.5" fill={color} />}
      {kind === "pill" && <rect x="3" y="4.5" width="18" height="15" rx="7.5" fill={color} />}
      {kind === "diamond" && <polygon points="12,2 22,12 12,22 2,12" fill={color} />}
      {kind === "hex" && <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill={color} />}
      {kind === "ring" && (
        <circle cx="12" cy="12" r="8" fill="none" stroke={color} strokeWidth="4" />
      )}
    </svg>
  );
}

/** Continuously loops: geometric shapes -> warp to second shape set -> morph into "shape" -> repeat */
function MorphingShapeWord() {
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

      {SHAPE_LETTERS.map((item, idx) => (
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
            <GeometricPrimitive kind={item.shapeA} color={item.colorA} />
          </motion.span>

          {/* Shape Set B (warps from Set A before morphing into letters) */}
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
            <GeometricPrimitive kind={item.shapeB} color={item.colorB} />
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
            {item.char}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export default function VinylShelf({
  records,
  activeId,
  draggingId,
  onSelect,
  onPointerStart,
  didDragRef,
}: VinylShelfProps) {
  const [hoveredId, setHoveredId] = useState<VinylRecord["id"] | null>(null);
  const [mobileHoveredId, setMobileHoveredId] = useState<VinylRecord["id"] | null>(
    null
  );

  return (
    <motion.div
      style={{ willChange: "transform, opacity" }}
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{
        opacity: 0,
        x: -240,
        transition: {
          x: { duration: 0.56, delay: 0.14, ease: [0.22, 1, 0.36, 1] },
          opacity: { duration: 0.44, delay: 0.22, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="w-full h-full flex flex-col py-0"
    >
      {/* Intro Block — compact & fluid on phones/tablets, balanced above sleeves on desktop */}
      <div className="shrink-0 lg:flex-1 lg:min-h-0 flex flex-col justify-start lg:justify-center pb-2 lg:pb-2 w-full pr-0 lg:pr-4">
        <h1 className="font-sans font-extrabold text-[23px] sm:text-[32px] md:text-[38px] lg:text-[32px] xl:text-[42px] 2xl:text-[46px] leading-[1.12] lg:leading-[1.08] tracking-tight text-[var(--ink)] xl:whitespace-nowrap">
          Good{" "}
          <span className="relative inline-block px-0.5">
            ideas
            <svg
              viewBox="0 0 160 66"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-[15%] -inset-y-[22%] w-[130%] h-[144%] overflow-visible"
            >
              <motion.path
                d="M 52 16 C 18 24, 4 40, 14 52 C 26 64, 102 64, 138 48 C 160 38, 160 16, 132 10 C 110 5, 86 6, 70 9"
                stroke="#E4062F"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
          </span>{" "}
          deserve to take <MorphingShapeWord />.
        </h1>

        <p className="mt-2 sm:mt-3 font-sans text-[13.5px] sm:text-[15.5px] md:text-[16.5px] lg:text-[16px] xl:text-[18px] leading-snug sm:leading-relaxed text-[var(--ink)] w-full max-w-[600px] lg:w-[min(56vw,780px)] xl:w-[860px] xl:max-w-none">
          Every project starts somewhere: an idea, a problem, a possibility. I turn those starting points{" "}
          <br className="hidden xl:inline" />
          into thoughtful digital experiences through the craft of web design and development.
        </p>
      </div>

      {/* MOBILE & TABLET PORTRAIT (< lg): HORIZONTAL OVERLAPPING VINYL STACK */}
      <div
        onMouseLeave={() => setMobileHoveredId(null)}
        className="flex lg:hidden flex-1 min-h-0 w-full items-center justify-center py-2"
      >
        <div
          style={{
            ["--sleeve-s" as string]: "min(43vw, 224px, 24dvh)",
          }}
          className="relative flex items-center justify-center w-full overflow-visible"
        >
          {records.map((record, idx) => {
            const isActive = activeId === record.id;
            const isDragging = draggingId === record.id;
            const isDimmed = draggingId !== null && !isDragging;
            const isHovered = mobileHoveredId === record.id;
            const accentColor = SLEEVE_ACCENTS[idx % SLEEVE_ACCENTS.length];
            const num = String(idx + 1).padStart(2, "0");

            return (
              <motion.button
                key={`h-${record.id}`}
                type="button"
                onPointerDown={(e) => onPointerStart(record, e)}
                onMouseEnter={() => setMobileHoveredId(record.id)}
                onFocus={() => setMobileHoveredId(record.id)}
                onBlur={(e) => {
                  if (
                    !e.currentTarget.parentElement?.contains(
                      e.relatedTarget as Node | null
                    )
                  ) {
                    setMobileHoveredId(null);
                  }
                }}
                onClick={() => {
                  if (didDragRef.current) {
                    didDragRef.current = false;
                    return;
                  }
                  onSelect(record);
                }}
                initial={{ opacity: 0, x: -16 }}
                animate={{
                  opacity: isDimmed ? 0.28 : 1,
                  y: isHovered && !draggingId ? -14 : 0,
                  scale: isHovered && !draggingId ? 1.03 : 1,
                }}
                transition={{
                  duration: 0.26,
                  delay: mobileHoveredId || draggingId ? 0 : idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  width: "var(--sleeve-s)",
                  height: "var(--sleeve-s)",
                  marginLeft:
                    idx > 0 ? "calc(-1 * var(--sleeve-s) * 0.63)" : undefined,
                  zIndex: isHovered ? 50 : (records.length - idx) * 10,
                }}
                className="group relative shrink-0 text-left focus:outline-none cursor-grab active:cursor-grabbing touch-none select-none"
              >
                {/* Vinyl disc peeking UPWARD out of the horizontally stacked sleeve */}
                <div
                  className={`absolute left-[4%] top-[4%] w-[92%] aspect-square transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isHovered && !isDragging
                      ? "-translate-y-[26%] rotate-[24deg] opacity-100"
                      : "translate-y-0 rotate-0 opacity-0 pointer-events-none"
                  }`}
                >
                  <VinylPeekDisc accent={accentColor} cover={record.cover} />
                </div>

                {/* Square 1:1 Album Sleeve */}
                <div
                  className={`relative z-10 w-full h-full overflow-hidden bg-[#161616] text-white flex flex-col justify-between border border-white/10 transition-shadow duration-200 ${
                    isDragging || isActive || isHovered
                      ? "shadow-[4px_4px_0_#E4062F]"
                      : "shadow-[0_10px_22px_rgba(0,0,0,0.38)]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={record.cover}
                    alt={record.title}
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    draggable={false}
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-black/25"
                  />

                  {/* Exposed RIGHT spine label for records 02, 03, 04 stacked horizontally behind 01 */}
                  {idx > 0 && !isHovered && (
                    <div className="pointer-events-none absolute inset-y-0 right-0 w-[37%] z-20 bg-gradient-to-l from-black/92 via-black/72 to-transparent flex flex-col items-center justify-between py-2.5 px-1">
                      <span className="font-mono text-[11px] sm:text-xs font-bold tracking-tight text-white">
                        {num}
                      </span>
                      <span
                        style={{ writingMode: "vertical-rl" }}
                        className="font-display font-bold text-[10px] sm:text-[12px] tracking-tight uppercase text-white/95 truncate max-h-[68%] rotate-180"
                      >
                        {record.shortTitle}
                      </span>
                      {record.id === "contact" ? (
                        <span className="h-2 w-2 rounded-full bg-accent shrink-0" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-white/35 shrink-0" />
                      )}
                    </div>
                  )}

                  {/* Full Top Strip (always shown on frontmost 01 sleeve, or any sleeve when hovered/focused) */}
                  {(idx === 0 || isHovered) && (
                    <div className="relative z-10 px-2.5 sm:px-3.5 py-2 sm:py-2.5 bg-gradient-to-b from-black/88 via-black/55 to-transparent flex items-center justify-between gap-1.5 shrink-0">
                      <div className="flex items-baseline gap-1.5 min-w-0">
                        <span className="font-mono text-xs sm:text-sm font-bold tracking-tight shrink-0">
                          {num}
                        </span>
                        <span className="font-display font-bold text-[11px] sm:text-[13px] tracking-tight uppercase truncate">
                          {record.shortTitle}
                        </span>
                      </div>
                      {record.id === "contact" && (
                        <span className="shrink-0 px-1.5 py-0.5 bg-accent text-white font-mono text-[7px] font-bold tracking-[0.1em] uppercase">
                          LTD
                        </span>
                      )}
                    </div>
                  )}

                  {/* Bottom Tagline (frontmost 01 or hovered) */}
                  {(idx === 0 || isHovered) && (
                    <div className="relative z-10 px-2.5 sm:px-3.5 pb-2 pt-4 bg-gradient-to-t from-black/88 via-black/50 to-transparent flex items-end justify-between gap-2">
                      <span className="font-sans text-[10px] sm:text-[11px] font-medium text-white/80 line-clamp-1">
                        {record.title}
                      </span>
                      <span className="font-mono text-[8px] sm:text-[9px] font-bold tracking-[0.12em] uppercase text-white/90 shrink-0">
                        {record.side}
                      </span>
                    </div>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* DESKTOP (lg+): Original Bottom-Left Vertical Stack of 1:1 Square Album Covers */}
      <div
        onMouseLeave={() => setHoveredId(null)}
        className="hidden lg:block relative shrink-0 w-full max-w-[520px] lg:max-w-[540px] xl:max-w-[680px] -mb-32 sm:-mb-40 lg:-mb-48 xl:-mb-64"
      >
        {(() => {
          const orderedRecords = [...records].reverse();
          const hoveredDisplayIndex = hoveredId
            ? orderedRecords.findIndex((r) => r.id === hoveredId)
            : -1;
          const hoverLift =
            hoveredDisplayIndex === orderedRecords.length - 1 ? -56 : -175;

          return orderedRecords.map((record, displayIndex) => {
            const originalIndex = records.findIndex((r) => r.id === record.id);
            const isActive = activeId === record.id;
            const isDragging = draggingId === record.id;
            const isDimmed = draggingId !== null && !isDragging;
            const isHovered = hoveredId === record.id;
            const isAboveHovered =
              hoveredDisplayIndex >= 0 &&
              displayIndex < hoveredDisplayIndex &&
              !draggingId;
            const shouldLift =
              hoveredDisplayIndex >= 0 &&
              displayIndex <= hoveredDisplayIndex &&
              !draggingId;
            const accentColor = SLEEVE_ACCENTS[originalIndex % SLEEVE_ACCENTS.length];
            const num = String(originalIndex + 1).padStart(2, "0");

            return (
              <motion.button
                key={record.id}
                type="button"
                onPointerDown={(e) => onPointerStart(record, e)}
                onMouseEnter={() => setHoveredId(record.id)}
                onFocus={() => setHoveredId(record.id)}
                onBlur={(e) => {
                  if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node | null)) {
                    setHoveredId(null);
                  }
                }}
                onClick={() => {
                  if (didDragRef.current) {
                    didDragRef.current = false;
                    return;
                  }
                  onSelect(record);
                }}
                initial={{ opacity: 0, y: 18 }}
                animate={{
                  opacity: isDimmed ? 0.28 : 1,
                  // Raise hovered sleeve AND sleeves above it, slide hovered sleeve right, and scale upper sleeves equally
                  x: isHovered && !draggingId ? 36 : 0,
                  y: shouldLift ? hoverLift : 0,
                  scale: isAboveHovered ? 0.88 : 1,
                }}
                transition={{
                  duration: 0.3,
                  delay: hoveredId || draggingId ? 0 : displayIndex * 0.045,
                  ease: [0.16, 1, 0.3, 1],
                }}
                // Strict stack order + 78px visible cover strip per album
                style={{
                  zIndex: (displayIndex + 1) * 10,
                  marginTop: displayIndex > 0 ? "calc(-100% + 78px)" : undefined,
                  transformOrigin: "top center",
                }}
              className="group relative block w-full aspect-square text-left focus:outline-none cursor-grab active:cursor-grabbing touch-none select-none"
            >
              {/* Vinyl disc proportional to a real 12" LP inside its square sleeve (~95%) */}
              <div
                className={`absolute top-[2.5%] right-[2.5%] w-[95%] aspect-square transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isHovered && !isDragging
                    ? "translate-x-[24%] rotate-[30deg] opacity-100 pointer-events-auto"
                    : "translate-x-0 rotate-0 opacity-0 pointer-events-none"
                }`}
              >
                <VinylPeekDisc accent={accentColor} cover={record.cover} />
              </div>

              {/* Perfect 1:1 square album sleeve */}
              <div
                className={`relative z-10 w-full h-full overflow-hidden bg-[#161616] text-white flex flex-col justify-between transition-shadow duration-200 ${
                  isDragging || isActive || isHovered
                    ? "shadow-[6px_6px_0_#E4062F]"
                    : "shadow-[0_12px_28px_rgba(0,0,0,0.35)]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={record.cover}
                  alt={record.title}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  draggable={false}
                />

                {/* Subtle full-cover dark overlay so sleeve text pops cleanly */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-black/25"
                />

                {/* Top strip: 78px at rest, 89px when scaled to 0.88 (89 * 0.88 ≈ 78px) so top & bottom padding stay equal */}
                <div
                  style={{ height: isAboveHovered ? 89 : 78 }}
                  className="relative z-10 px-5 sm:px-6 bg-gradient-to-b from-black/85 via-black/55 to-transparent flex items-center justify-between gap-2.5 shrink-0"
                >
                  <div className="flex items-baseline gap-2.5 min-w-0">
                    <span className="font-mono text-base sm:text-lg font-bold tracking-tight shrink-0">
                      {num}
                    </span>
                    <span className="font-display font-bold text-sm sm:text-base xl:text-lg tracking-tight uppercase truncate">
                      {record.title}
                    </span>
                  </div>
                  {record.id === "contact" && (
                    <span className="shrink-0 px-2 py-0.5 bg-accent text-white font-mono text-[8.5px] font-bold tracking-[0.14em] uppercase">
                      LIMITED EDITION
                    </span>
                  )}
                </div>

                {/* Bottom info inside the square cover */}
                <div className="relative z-10 px-5 sm:px-6 pb-4 pt-6 bg-gradient-to-t from-black/85 via-black/50 to-transparent flex items-end justify-between gap-3">
                  <p className="font-sans text-xs sm:text-sm font-medium text-white/80 line-clamp-2">
                    {record.tagline}
                  </p>
                  <span className="font-mono text-[9.5px] font-bold tracking-[0.14em] uppercase text-white/90 shrink-0">
                    {record.side}
                  </span>
                </div>
              </div>
              </motion.button>
            );
          });
        })()}
      </div>
    </motion.div>
  );
}
