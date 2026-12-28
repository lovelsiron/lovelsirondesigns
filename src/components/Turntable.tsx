"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Square } from "lucide-react";
import { VinylRecord } from "@/data/records";

interface TurntableProps {
  activeRecord: VinylRecord | null;
  isPlaying: boolean;
  rpm: 33 | 45;
  isDropTarget?: boolean;
  onTogglePlay: () => void;
  onToggleRpm: () => void;
  onNext: () => void;
  onShuffle: () => void;
  onEject: () => void;
}

/**
 * 4:3 landscape turntable matching the uploaded reference 1:1,
 * colored strictly with the lovel palette (#FFFFFF, #F2F2F2, #161616, #E4062F).
 *
 * Normalized 4:3 coordinate system (640 x 480):
 *  - Platter center: (266, 240) => left: 41.5625%, top: 50%
 *    - Outer rim: r = 228
 *    - Vinyl disc: r = 206 (diameter 412 => width 64.375%, aspect 1:1)
 *    - Grooves: r = 102..206, Label: r = 76
 *  - Tonearm pivot: (536, 114) => left: 83.75%, top: 23.75%
 *    - Rendered inside a 0x0 HTML motion.div so CSS rotate() ALWAYS pivots
 *      on the exact pixel center of the black circular base in every browser!
 *    - Parked (0°):   stylus rests at (472, 416), r ≈ 271px (cleanly outside rim r=228)
 *    - Paused (11°):  needle lifted over outer edge (r ≈ 218px)
 *    - Playing (21°): needle dropped squarely onto spinning grooves (r ≈ 168px)
 */
export default function Turntable({
  activeRecord,
  isPlaying,
  rpm,
  isDropTarget = false,
  onTogglePlay,
  onToggleRpm,
  onNext,
  onShuffle,
  onEject,
}: TurntableProps) {
  const [knobSteps, setKnobSteps] = useState(0);
  const spinDuration = rpm === 45 ? "1.33s" : "2.1s";

  const armAngle = activeRecord && isPlaying ? 21 : activeRecord ? 11 : 0;
  const shadowOffset =
    activeRecord && isPlaying
      ? { x: 4, y: 7, opacity: 0.18 }
      : { x: 13, y: 18, opacity: 0.12 };

  const handleKnobTurn = () => {
    setKnobSteps((s) => s + 1);
    onNext();
  };

  return (
    <div
      className={`relative w-full h-auto max-h-full max-w-[920px] aspect-[4/3] rounded-[20px] border overflow-hidden select-none transition-all duration-300 ${
        isDropTarget
          ? "border-[#E4062F] border-2 shadow-[0_0_0_4px_rgba(228,6,47,0.22),0_28px_64px_-22px_rgba(228,6,47,0.45)] scale-[1.015]"
          : "border-[var(--ink)]/15 shadow-[0_24px_56px_-22px_rgba(0,0,0,0.45)]"
      }`}
      style={{ backgroundColor: "var(--deck-surface)" }}
    >
      {/* Subtle drop ring highlight when dragging a disc over the deck */}
      {isDropTarget && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-40 rounded-full border-[3px] border-dashed border-[#E4062F] flex items-center justify-center animate-pulse"
          style={{
            left: "41.5625%",
            top: "50%",
            width: "70%",
            aspectRatio: "1 / 1",
          }}
        >
          <span className="px-3 py-1 rounded-full bg-[#E4062F] text-white font-mono text-[10px] font-bold tracking-[0.18em] uppercase shadow-lg">
            Drop to spin
          </span>
        </div>
      )}
      {/* STATIONARY BACKGROUND SVG: Outer Platter Rim + Dark Tonearm Base */}
      <svg
        viewBox="0 0 640 480"
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        {/* Outer platter metallic ring */}
        <circle cx="266" cy="240" r="228" fill="var(--deck-rim)" />
        <circle cx="266" cy="240" r="208" fill="var(--vinyl-bed)" />

        {/* Dark circular tonearm base (exact pivot at 536, 114) */}
        <circle cx="536" cy="114" r="52" fill="var(--deck-base)" />
        {/* Indicator dot on lower-right edge of base */}
        <circle cx="566" cy="144" r="8" fill="var(--deck-dot)" />
      </svg>

      {/* SPINNING VINYL DISC + CENTER LABEL (HTML centered => 100% concentric, zero wobble) */}
      <div
        data-turntable-disc
        className="absolute -translate-x-1/2 -translate-y-1/2"
        style={{
          left: "41.5625%",
          top: "50%",
          width: "64.375%",
          aspectRatio: "1 / 1",
        }}
      >
        <button
          type="button"
          onClick={activeRecord ? onTogglePlay : onShuffle}
          className="relative block w-full h-full rounded-full cursor-pointer focus:outline-none"
          aria-label={
            activeRecord
              ? isPlaying
                ? "Pause turntable"
                : "Play turntable"
              : "Load a random record"
          }
        >
          {/* Rotating disc layer */}
          <div
            className={`absolute inset-0 rounded-full vinyl-spin-css ${
              activeRecord && isPlaying ? "" : "vinyl-spin-paused"
            }`}
            style={{
              ["--spin-duration" as string]: spinDuration,
              backgroundColor: "var(--vinyl-black)",
            }}
          >
            {/* Concentric groove rings */}
            <svg
              viewBox="0 0 412 412"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <circle cx="206" cy="206" r="180" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2.8" />
              <circle cx="206" cy="206" r="150" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2.5" />
              <circle cx="206" cy="206" r="120" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="2.2" />
              {/* Rotating subtle highlight arcs so motion reads clearly */}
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

            {/* Center Label (diameter 152/412 = 36.89%) */}
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full overflow-hidden flex items-center justify-center"
              style={{
                width: "36.89%",
                height: "36.89%",
                backgroundColor: activeRecord ? activeRecord.labelTint : "#E4062F",
              }}
            >
              {activeRecord && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeRecord.cover}
                    alt={activeRecord.title}
                    className="w-full h-full object-cover"
                    draggable={false}
                  />
                  <div className="pointer-events-none absolute inset-0 rounded-full ring-[4px] ring-inset ring-[#E4062F]/85" />
                </>
              )}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[14%] left-1/2 -translate-x-1/2 h-[6%] w-[6%] rounded-full bg-white/85"
              />
            </div>
          </div>

          {/* STATIONARY BOWTIE SHEEN + EXACT DEAD-WAX MASK (r = 76..102) */}
          <svg
            viewBox="0 0 412 412"
            className="pointer-events-none absolute inset-0 w-full h-full rounded-full"
            aria-hidden="true"
          >
            <g transform="rotate(13 206 206)">
              <path d="M206 206 L136 8 A206 206 0 0 1 276 8 Z" fill="#ffffff" fillOpacity="0.09" />
              <path d="M206 206 L168 3 A206 206 0 0 1 244 3 Z" fill="#ffffff" fillOpacity="0.065" />
              <path d="M206 206 L276 404 A206 206 0 0 1 136 404 Z" fill="#ffffff" fillOpacity="0.09" />
              <path d="M206 206 L244 409 A206 206 0 0 1 168 409 Z" fill="#ffffff" fillOpacity="0.065" />
            </g>
            {/* Solid dead-wax ring masking wedges cleanly around the label */}
            <circle cx="206" cy="206" r="89" fill="none" stroke="var(--vinyl-deadwax)" strokeWidth="26" />
          </svg>

          {/* Stationary center spindle hole with subtle shadow */}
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
        </button>
      </div>

      {/*
        PERFECT 1:1 SCALING TONEARM
        Rotates around exact percentage pivot (536/640 = 83.75%, 114/480 = 23.75%)
        of the FULL 4:3 container => 100% LOCKED to the black circular base!
      */}
      {/* Shadow arm */}
      <motion.div
        aria-hidden="true"
        animate={{
          rotate: armAngle,
          x: shadowOffset.x,
          y: shadowOffset.y,
          opacity: shadowOffset.opacity,
        }}
        transition={{ type: "spring", stiffness: 62, damping: 14, mass: 0.9 }}
        style={{ transformOrigin: "83.75% 23.75%" }}
        className="pointer-events-none absolute inset-0 z-10"
      >
        <svg viewBox="0 0 640 480" className="w-full h-full">
          <path
            d="M536 114 L536 306 Q536 334 516 358 L488 390"
            fill="none"
            stroke="#000000"
            strokeWidth="17"
            strokeLinecap="round"
          />
          <g transform="translate(488 390) rotate(42)">
            <rect x="-14" y="-6" width="28" height="44" rx="5" fill="#000000" />
            <line
              x1="14"
              y1="22"
              x2="31"
              y2="22"
              stroke="#000000"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </motion.div>

      {/* Real tonearm (rotates around exact 83.75% 23.75% of the FULL container => 100% LOCKED to black base!) */}
      <motion.div
        aria-hidden="true"
        animate={{ rotate: armAngle }}
        transition={{ type: "spring", stiffness: 62, damping: 14, mass: 0.9 }}
        style={{ transformOrigin: "83.75% 23.75%" }}
        className="pointer-events-none absolute inset-0 z-20"
      >
        <svg viewBox="0 0 640 480" className="w-full h-full">
          {/* Rear counterweight assembly (kept well inside top/right edges!) */}
          <g transform="translate(536 114) rotate(22)">
            <rect x="-7" y="-70" width="14" height="70" rx="5" fill="#707070" />
            <rect x="-19" y="-62" width="38" height="30" rx="4" fill="#464646" />
            <rect x="-19" y="-50" width="38" height="10" fill="#a2a2a2" />
            <rect x="-13" y="-67" width="26" height="7" rx="3" fill="#2c2c2c" />
          </g>

          {/* Curved metallic tonearm tube */}
          <path
            d="M536 114 L536 306 Q536 334 516 358 L488 390"
            fill="none"
            stroke="#9a9a9a"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M533 114 L533 304 Q533 330 514 354 L487 387"
            fill="none"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Angled Headshell & Cartridge */}
          <g transform="translate(488 390) rotate(42)">
            <rect x="-14" y="-6" width="28" height="44" rx="5" fill="#323232" />
            <rect
              x="-5"
              y="32"
              width="10"
              height="7"
              rx="1.5"
              fill={activeRecord && isPlaying ? "#E4062F" : "#707070"}
            />
            <line
              x1="14"
              y1="22"
              x2="31"
              y2="22"
              stroke="#8d8d8d"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>

          {/* Pivot gimbal ring */}
          <circle cx="536" cy="114" r="28" fill="#b8b8b8" />
          <circle cx="536" cy="114" r="18" fill="#909090" />

          {/* Signature angled white pivot cap bar */}
          <g transform="translate(536 114) rotate(-42)">
            <rect x="-10" y="-40" width="20" height="52" rx="10" fill="#f2f2f2" />
          </g>
        </svg>
      </motion.div>

      {/* INTERACTIVE CONTROLS MATCHING REFERENCE POSITIONING */}

      {/* 1. Top-Left Rounded Square Play / Pause Button */}
      <button
        type="button"
        onClick={activeRecord ? onTogglePlay : onShuffle}
        title={activeRecord ? (isPlaying ? "Pause" : "Play") : "Play a random record"}
        aria-label={activeRecord ? (isPlaying ? "Pause turntable" : "Play turntable") : "Play random record"}
        className={`absolute top-[4.6%] left-[4.1%] z-30 w-[7%] aspect-square rounded-[20%] border-[3px] flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95 hover:border-[#E4062F] ${
          activeRecord && isPlaying
            ? "bg-[#E4062F] border-[#a80523] shadow-[0_0_16px_rgba(228,6,47,0.45)]"
            : ""
        }`}
        style={
          !(activeRecord && isPlaying)
            ? {
                backgroundColor: "var(--deck-ctrl)",
                borderColor: "var(--deck-ctrl-border)",
              }
            : undefined
        }
      >
        <span
          className={`h-2.5 w-2.5 rounded-full transition-colors ${
            activeRecord && isPlaying ? "bg-white" : "bg-[#E4062F]/85"
          }`}
        />
      </button>

      {/* Subtle Eject button beside top-left square (only when record loaded) */}
      {activeRecord && (
        <button
          type="button"
          onClick={onEject}
          title="Stop & return to shelf"
          aria-label="Stop and return record to shelf"
          className="absolute top-[5.6%] left-[12.6%] z-30 h-[6.8%] aspect-square rounded-full border-2 hover:border-[#E4062F] hover:text-[#E4062F] flex items-center justify-center transition-colors cursor-pointer"
          style={{
            backgroundColor: "var(--deck-ctrl)",
            borderColor: "var(--deck-ctrl-border)",
            color: "var(--deck-text)",
          }}
        >
          <Square size={9} fill="currentColor" />
        </button>
      )}

      {/* 2. Bottom-Left Round Rotary Selector Knob (fixed: NO padding-top stretching!) */}
      <motion.button
        type="button"
        onClick={handleKnobTurn}
        animate={{ rotate: knobSteps * 90 }}
        transition={{ type: "spring", stiffness: 200, damping: 18 }}
        title="Next record"
        aria-label="Switch to next record"
        className="absolute bottom-[5%] left-[3.4%] z-30 w-[8.4%] aspect-square rounded-full border-[3px] hover:border-[#E4062F] transition-colors cursor-pointer"
        style={{
          backgroundColor: "var(--deck-ctrl)",
          borderColor: "var(--deck-ctrl-border)",
        }}
      >
        <span
          className="absolute top-[16%] left-1/2 -translate-x-1/2 w-[22%] aspect-square rounded-full"
          style={{ backgroundColor: "var(--deck-knob-dot)" }}
        />
      </motion.button>

      {/* 3. Right-Side Vertical Pitch / RPM Fader (33 ↔ 45 RPM) */}
      <button
        type="button"
        onClick={onToggleRpm}
        title={`Speed: ${rpm} RPM (click to toggle 33/45)`}
        aria-label={`Switch speed from ${rpm} RPM`}
        className="absolute bottom-[5%] right-[3.8%] z-30 w-[6.9%] h-[42%] rounded-[8px] flex items-center justify-center cursor-pointer group focus:outline-none"
        style={{ backgroundColor: "var(--deck-fader)" }}
      >
        <span className="w-[18%] h-[82%] rounded-full bg-[#161616]" />
        <motion.span
          animate={{ top: rpm === 45 ? "18%" : "58%" }}
          transition={{ type: "spring", stiffness: 240, damping: 22 }}
          className="absolute left-1/2 -translate-x-1/2 w-[82%] aspect-square rounded-[20%] bg-[#f2f2f2] border-[3px] border-[#d0d0d0] group-hover:border-[#E4062F] transition-colors shadow-[0_3px_6px_rgba(0,0,0,0.35)]"
        />
        <span
          className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 font-mono text-[9px] font-bold tracking-wider"
          style={{ color: "var(--deck-text)" }}
        >
          {rpm}
        </span>
      </button>
    </div>
  );
}
