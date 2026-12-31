"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Aperture, Music } from "lucide-react";
import { VinylRecord } from "@/data/records";

const emptySubscribe = () => () => {};

interface MinimalHeaderProps {
  activeRecord: VinylRecord | null;
  isPlaying: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
  onReset: () => void;
}

export default function MinimalHeader({
  activeRecord,
  isPlaying,
  isMuted,
  onToggleMute,
  onReset,
}: MinimalHeaderProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = mounted ? (resolvedTheme ?? theme) !== "light" : true;

  return (
    <header className="relative z-40 shrink-0 w-full">
      <div className="w-full px-4 sm:px-8 lg:px-20 xl:px-28 h-[58px] sm:h-[72px] lg:h-[80px] flex items-center justify-between gap-3 sm:gap-4">
        {/* Left: Lovel logo + role */}
        <button
          type="button"
          onClick={onReset}
          className="inline-flex flex-col items-start gap-0.5 sm:gap-1 hover:opacity-80 transition-opacity cursor-pointer focus:outline-none text-left"
          aria-label="Lovel — return to cover shelf"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/lovel-logo.svg"
            alt="lovel"
            width={84}
            height={26}
            className="h-[20px] sm:h-[25px] lg:h-[28px] w-auto select-none"
            draggable={false}
          />
          <span className="font-sans font-semibold text-[11px] sm:text-xs lg:text-[13px] leading-none tracking-tight text-[var(--ink)]">
            developer &amp; designer
          </span>
        </button>

        {/* Right: Subtle status + Master Mute Note + Signature F-stop Theme Switch */}
        <div className="flex items-center gap-2 sm:gap-3.5">
          <div className="hidden md:flex items-center gap-2.5">
            <span
              className={`h-2.5 w-2.5 rounded-full border border-[var(--ink)] ${
                isPlaying
                  ? "bg-accent"
                  : activeRecord
                    ? "bg-[var(--ink)]/50"
                    : "bg-transparent"
              }`}
            />
            <span className="font-mono text-xs lg:text-[13px] font-semibold tracking-[0.12em] uppercase text-[var(--muted)]">
              {activeRecord
                ? `${isPlaying ? "Spinning" : "Paused"} · ${activeRecord.shortTitle}`
                : isPlaying
                  ? "Spinning · Select a record"
                  : "Paused · Select a record"}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            title={isMuted ? "Unmute music" : "Mute all music"}
            aria-label={isMuted ? "Unmute music" : "Mute all music"}
            aria-pressed={isMuted}
            className={`shrink-0 h-[28px] w-[28px] sm:h-[30px] sm:w-[30px] rounded-full border-2 border-[var(--ink)] flex items-center justify-center cursor-pointer transition-colors group ${
              isMuted
                ? "bg-accent text-white"
                : "bg-[var(--panel-alt)] text-[var(--ink)]"
            }`}
          >
            <span className="relative inline-flex items-center justify-center">
              <Music
                size={13}
                strokeWidth={2.2}
                className={isMuted ? "opacity-95" : "group-hover:text-accent transition-colors"}
              />
              {isMuted && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute w-[18px] h-[2px] bg-white rounded-full -rotate-45"
                />
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="shrink-0 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border-2 border-[var(--ink)] bg-[var(--panel-alt)] text-[var(--ink)] flex items-center gap-1.5 sm:gap-2 cursor-pointer transition-colors group"
            aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
          >
            <span className="font-mono text-[9.5px] sm:text-[10px] font-bold tracking-wider">
              {isDark ? "F.24" : "F.1.4"}
            </span>
            <span
              className={`transition-transform duration-500 ${
                isDark ? "rotate-0" : "rotate-180"
              }`}
            >
              <Aperture
                size={13}
                strokeWidth={2.2}
                className="group-hover:text-accent transition-colors sm:w-[14px] sm:h-[14px]"
              />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
