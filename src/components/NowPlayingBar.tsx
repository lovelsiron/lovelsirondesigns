"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { VinylRecord } from "@/data/records";

const emptySubscribe = () => () => {};

interface NowPlayingBarProps {
  record: VinylRecord;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onOpenCover: () => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function NowPlayingBar({
  record,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  onTogglePlay,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onOpenCover,
}: NowPlayingBarProps) {
  const { theme, resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isDark = mounted ? (resolvedTheme ?? theme) !== "light" : true;

  const progressRef = useRef<HTMLDivElement | null>(null);
  const volumeRef = useRef<HTMLDivElement | null>(null);
  const volumeAreaRef = useRef<HTMLDivElement | null>(null);
  const [isDraggingProgress, setIsDraggingProgress] = useState(false);
  const [isDraggingVolume, setIsDraggingVolume] = useState(false);

  // Allow mouse scroll wheel anywhere over the volume icon/slider to smoothly adjust volume
  useEffect(() => {
    const el = volumeAreaRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.05 : -0.05;
      const base = isMuted ? 0 : volume;
      const next = Math.max(0, Math.min(1, Math.round((base + delta) * 100) / 100));
      if (isMuted && next > 0) {
        onToggleMute();
      }
      onVolumeChange(next);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [volume, isMuted, onVolumeChange, onToggleMute]);

  // Always contrast cleanly against the page background (white in dark mode, dark in light mode)
  const palette = isDark
    ? {
        bg: "#ffffff",
        border: "rgba(22, 22, 22, 0.16)",
        ink: "#161616",
        muted: "rgba(22, 22, 22, 0.62)",
        track: "rgba(22, 22, 22, 0.2)",
        btnBg: "#161616",
        btnInk: "#ffffff",
      }
    : {
        bg: "#161616",
        border: "rgba(255, 255, 255, 0.14)",
        ink: "#ffffff",
        muted: "rgba(255, 255, 255, 0.65)",
        track: "rgba(255, 255, 255, 0.25)",
        btnBg: "#ffffff",
        btnInk: "#161616",
      };

  const progressPercent =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const effectiveVolume = isMuted ? 0 : volume;
  const volumePercent = Math.round(effectiveVolume * 100);

  const seekFromClientX = (clientX: number) => {
    const rect = progressRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || duration <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    onSeek(ratio * duration);
  };

  const volumeFromClientX = (clientX: number) => {
    const rect = volumeRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const rounded = Math.round(ratio * 100) / 100;
    if (isMuted && rounded > 0) {
      onToggleMute();
    }
    onVolumeChange(rounded);
  };

  return (
    <div
      style={{
        backgroundColor: palette.bg,
        borderColor: palette.border,
        color: palette.ink,
      }}
      className="w-full rounded-[14px] sm:rounded-[16px] border px-3.5 sm:px-5 xl:px-6 py-2.5 sm:py-3 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45)] flex items-center select-none transition-colors duration-300"
    >
      <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 xl:gap-6">
        {/* TOP ROW (mobile) / LEFT (sm+): Clickable Album Cover + Title + Artist + mobile quick controls */}
        <div className="flex items-center justify-between gap-3 sm:w-[34%] sm:shrink-0 min-w-0">
          <div className="flex items-center gap-2.5 sm:gap-3.5 xl:gap-4 min-w-0 flex-1">
            <button
              type="button"
              onClick={onOpenCover}
              title="Click to view album cover"
              aria-label={`View ${record.title} album cover`}
              style={{ borderColor: palette.border }}
              className="group relative h-10 w-10 sm:h-12 sm:w-12 xl:h-14 xl:w-14 shrink-0 rounded-[8px] overflow-hidden border hover:border-[#E4062F] transition-all cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E4062F]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={record.cover}
                alt={record.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                draggable={false}
              />
            </button>

            <div className="min-w-0">
              <p
                title={record.title}
                style={{ color: palette.ink }}
                className="font-sans font-bold text-[13px] sm:text-[14px] xl:text-[16px] leading-snug truncate"
              >
                {record.title}
              </p>
              <p
                style={{ color: palette.muted }}
                className="mt-0.5 sm:mt-1 font-sans text-[11.5px] sm:text-[12px] xl:text-[14px] leading-tight truncate"
              >
                lovel
              </p>
            </div>
          </div>

          {/* Mobile-only compact Play/Pause + Mute controls */}
          <div className="flex sm:hidden items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted || volume === 0 ? "Unmute" : "Mute"}
              style={{ color: isMuted || volume === 0 ? "#E4062F" : palette.ink }}
              className="p-1.5 hover:opacity-80 transition-opacity cursor-pointer focus:outline-none"
            >
              {isMuted || volume === 0 ? (
                <VolumeX size={18} strokeWidth={2} />
              ) : volume < 0.5 ? (
                <Volume1 size={18} strokeWidth={2} />
              ) : (
                <Volume2 size={18} strokeWidth={2} />
              )}
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              style={{
                backgroundColor: palette.btnBg,
                color: palette.btnInk,
              }}
              className="h-9 w-9 rounded-full active:scale-95 transition-transform flex items-center justify-center cursor-pointer focus:outline-none"
            >
              {isPlaying ? (
                <Pause size={15} fill="currentColor" strokeWidth={0} />
              ) : (
                <Play size={15} fill="currentColor" strokeWidth={0} className="translate-x-[1.5px]" />
              )}
            </button>
          </div>
        </div>

        {/* MIDDLE (sm+) / BOTTOM SCRUBBER (mobile): Prev/Play/Next + Progress Bar */}
        <div className="flex-1 min-w-0 flex flex-col items-center gap-1.5">
          <div className="hidden sm:flex items-center justify-center gap-5 xl:gap-6">
            <button
              type="button"
              onClick={() => {}}
              aria-label="Previous track"
              title="Previous"
              style={{ color: palette.muted }}
              className="hover:opacity-100 opacity-85 transition-opacity cursor-pointer focus:outline-none"
            >
              <SkipBack size={17} fill="currentColor" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              title={isPlaying ? "Pause" : "Play"}
              style={{
                backgroundColor: palette.btnBg,
                color: palette.btnInk,
              }}
              className="h-9 w-9 xl:h-10 xl:w-10 rounded-full hover:scale-105 active:scale-95 transition-transform flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E4062F]"
            >
              {isPlaying ? (
                <Pause size={16} fill="currentColor" strokeWidth={0} />
              ) : (
                <Play size={16} fill="currentColor" strokeWidth={0} className="translate-x-[1.5px]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {}}
              aria-label="Next track"
              title="Next"
              style={{ color: palette.muted }}
              className="hover:opacity-100 opacity-85 transition-opacity cursor-pointer focus:outline-none"
            >
              <SkipForward size={17} fill="currentColor" strokeWidth={1.8} />
            </button>
          </div>

          {/* Progress Bar with elapsed & total timestamps */}
          <div className="w-full flex items-center gap-2 sm:gap-2.5">
            <span
              style={{ color: palette.muted }}
              className="font-mono text-[10px] sm:text-[11px] xl:text-[12px] tabular-nums shrink-0 w-[30px] sm:w-[34px] text-right"
            >
              {formatTime(currentTime)}
            </span>

            <div
              ref={progressRef}
              role="slider"
              tabIndex={0}
              aria-label="Track progress"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(currentTime)}
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                setIsDraggingProgress(true);
                seekFromClientX(e.clientX);
              }}
              onPointerMove={(e) => {
                if (!isDraggingProgress) return;
                seekFromClientX(e.clientX);
              }}
              onPointerUp={(e) => {
                if (!isDraggingProgress) return;
                setIsDraggingProgress(false);
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
              onPointerCancel={(e) => {
                if (!isDraggingProgress) return;
                setIsDraggingProgress(false);
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
              onKeyDown={(e) => {
                if (duration <= 0) return;
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  onSeek(Math.min(duration, currentTime + 5));
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  onSeek(Math.max(0, currentTime - 5));
                }
              }}
              className="group relative flex-1 h-4 sm:h-5 flex items-center cursor-pointer touch-none focus:outline-none"
            >
              <div
                style={{ backgroundColor: palette.track }}
                className="relative w-full h-[4px] sm:h-[5px] rounded-full overflow-visible"
              >
                <div
                  className="h-full rounded-full transition-colors group-hover:!bg-[#E4062F]"
                  style={{ width: `${progressPercent}%`, backgroundColor: palette.ink }}
                />
                <span
                  aria-hidden="true"
                  style={{ left: `${progressPercent}%`, backgroundColor: palette.ink }}
                  className={`pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full shadow transition-opacity ${
                    isDraggingProgress ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}
                />
              </div>
            </div>

            <span
              style={{ color: palette.muted }}
              className="font-mono text-[10px] sm:text-[11px] xl:text-[12px] tabular-nums shrink-0 w-[30px] sm:w-[34px]"
            >
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* RIGHT (sm+): Clickable Mute Icon + Synced Volume Bar (supports drag, click & mouse wheel) */}
        <div
          ref={volumeAreaRef}
          className="hidden sm:flex items-center justify-end gap-2.5 shrink-0 w-[23%] min-w-[96px]"
        >
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted || volume === 0 ? "Unmute" : "Mute"}
            title={isMuted || volume === 0 ? "Unmute" : "Mute"}
            style={{ color: isMuted || volume === 0 ? "#E4062F" : palette.ink }}
            className="hover:opacity-80 transition-opacity cursor-pointer shrink-0 focus:outline-none"
          >
            {isMuted || volume === 0 ? (
              <VolumeX size={19} strokeWidth={2} />
            ) : volume < 0.5 ? (
              <Volume1 size={19} strokeWidth={2} />
            ) : (
              <Volume2 size={19} strokeWidth={2} />
            )}
          </button>

          <div
            ref={volumeRef}
            role="slider"
            tabIndex={0}
            aria-label="Volume"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={volumePercent}
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              setIsDraggingVolume(true);
              volumeFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!isDraggingVolume) return;
              volumeFromClientX(e.clientX);
            }}
            onPointerUp={(e) => {
              if (!isDraggingVolume) return;
              setIsDraggingVolume(false);
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
            }}
            onPointerCancel={(e) => {
              if (!isDraggingVolume) return;
              setIsDraggingVolume(false);
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                e.preventDefault();
                if (isMuted) onToggleMute();
                onVolumeChange(Math.min(1, Math.round((volume + 0.05) * 100) / 100));
              } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                e.preventDefault();
                onVolumeChange(Math.max(0, Math.round((volume - 0.05) * 100) / 100));
              }
            }}
            className="group relative flex-1 max-w-[112px] h-5 flex items-center cursor-pointer touch-none focus:outline-none"
          >
            <div
              style={{ backgroundColor: palette.track }}
              className="relative w-full h-[5px] rounded-full overflow-visible"
            >
              <div
                className="h-full rounded-full transition-colors group-hover:!bg-[#E4062F]"
                style={{ width: `${volumePercent}%`, backgroundColor: palette.ink }}
              />
              <span
                aria-hidden="true"
                style={{ left: `${volumePercent}%`, backgroundColor: palette.ink }}
                className={`pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full shadow transition-opacity ${
                  isDraggingVolume ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
