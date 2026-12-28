"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Aperture } from "lucide-react";
import { VinylRecord } from "@/data/records";

const emptySubscribe = () => () => {};

interface MinimalHeaderProps {
  activeRecord: VinylRecord | null;
  isPlaying: boolean;
  onReset: () => void;
}

export default function MinimalHeader({
  activeRecord,
  isPlaying,
  onReset,
}: MinimalHeaderProps) {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = mounted ? theme === "dark" : true;

  return (
    <header className="relative z-40 shrink-0 w-full">
      <div className="w-full px-6 sm:px-10 lg:px-20 xl:px-28 h-[64px] sm:h-[72px] flex items-center justify-between gap-4">
        {/* Left: Lovel logo */}
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center hover:opacity-80 transition-opacity cursor-pointer focus:outline-none"
          aria-label="Lovel — return to cover shelf"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/lovel-logo.svg"
            alt="lovel"
            width={84}
            height={26}
            className="h-[24px] sm:h-[28px] w-auto select-none"
            draggable={false}
          />
        </button>

        {/* Right: Subtle status + Signature F-stop Theme Switch */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden sm:flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full border border-[var(--ink)] ${
                activeRecord && isPlaying
                  ? "bg-accent"
                  : activeRecord
                    ? "bg-[var(--ink)]/50"
                    : "bg-transparent"
              }`}
            />
            <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--muted)]">
              {activeRecord
                ? `${isPlaying ? "Spinning" : "Paused"} · ${activeRecord.shortTitle}`
                : "Select a record"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="brutal-btn shrink-0 px-3 py-1.5 rounded-full bg-[var(--panel-alt)] text-[var(--ink)] flex items-center gap-2 cursor-pointer group"
            aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
          >
            <span className="font-mono text-[10px] font-bold tracking-wider">
              {isDark ? "F.24" : "F.1.4"}
            </span>
            <span
              className={`transition-transform duration-500 ${
                isDark ? "rotate-0" : "rotate-180"
              }`}
            >
              <Aperture
                size={14}
                strokeWidth={2.2}
                className="group-hover:text-accent transition-colors"
              />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
