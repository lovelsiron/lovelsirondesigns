"use client";

import { useState } from "react";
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

export default function VinylShelf({
  records,
  activeId,
  draggingId,
  onSelect,
  onPointerStart,
  didDragRef,
}: VinylShelfProps) {
  const [hoveredId, setHoveredId] = useState<VinylRecord["id"] | null>(null);

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24, scale: 0.98 }}
      transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      className="w-full h-full flex flex-col justify-between pt-2 sm:pt-3 pb-0"
    >
      {/* Top-Left Brand Tagline (Lorem Ipsum placeholder) */}
      <div className="w-full max-w-[620px] pr-4">
        <p className="font-display font-bold text-lg sm:text-xl lg:text-[24px] xl:text-[28px] leading-[1.15] tracking-tight text-[var(--ink)]">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.
        </p>
      </div>

      {/* Bottom-Left Stack of Larger 1:1 Square Album Covers pushed down toward bottom edge */}
      <div
        onMouseLeave={() => setHoveredId(null)}
        className="relative w-full max-w-[520px] lg:max-w-[600px] xl:max-w-[680px] mt-auto -mb-32 sm:-mb-40 lg:-mb-52 xl:-mb-64"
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
                    ? "translate-x-[34%] rotate-[30deg] opacity-100 pointer-events-auto"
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
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] pointer-events-none"
                  draggable={false}
                />

                {/* Top strip: 78px at rest, 89px when scaled to 0.88 (89 * 0.88 ≈ 78px) so top & bottom padding stay equal */}
                <div
                  style={{ height: isAboveHovered ? 89 : 78 }}
                  className="relative z-10 px-5 sm:px-6 bg-gradient-to-b from-black/80 via-black/45 to-transparent flex items-center justify-between gap-2.5 shrink-0"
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
                <div className="relative z-10 px-5 sm:px-6 pb-4 pt-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end justify-between gap-3">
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
