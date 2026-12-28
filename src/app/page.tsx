"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { VINYL_RECORDS, VinylRecord } from "@/data/records";
import MinimalHeader from "@/components/MinimalHeader";
import VinylShelf, { VinylPeekDisc } from "@/components/VinylShelf";
import RecordSleeveView from "@/components/RecordSleeveView";
import Turntable from "@/components/Turntable";

interface DragState {
  record: VinylRecord;
  x: number;
  y: number;
  isOverDeck: boolean;
  discSize: number;
}

const DEFAULT_BG_MUSIC = "/audio/bg-music.mp3";

export default function Home() {
  const [activeId, setActiveId] = useState<VinylRecord["id"] | null>(null);
  const [selectedTrackIdx, setSelectedTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.2);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const needsGestureRef = useRef(false);
  const playbackStateRef = useRef({ isPlaying: true, isMuted: false, volume: 0.2 });
  const turntableBoxRef = useRef<HTMLDivElement | null>(null);
  const didDragRef = useRef(false);
  const pendingDragRef = useRef<{
    record: VinylRecord;
    startX: number;
    startY: number;
    discSize: number;
    active: boolean;
  } | null>(null);

  const activeIndex = activeId
    ? VINYL_RECORDS.findIndex((r) => r.id === activeId)
    : -1;
  const activeRecord = activeIndex >= 0 ? VINYL_RECORDS[activeIndex] : null;
  const isShowcaseOpen = activeRecord !== null;
  const desiredAudioSrc = activeRecord?.audio ?? DEFAULT_BG_MUSIC;
  const audioSrc = desiredAudioSrc === failedSrc ? DEFAULT_BG_MUSIC : desiredAudioSrc;

  const tryPlayAudio = useCallback(() => {
    const audio = audioRef.current;
    const { isPlaying: playing, isMuted: muted, volume: vol } = playbackStateRef.current;
    if (!audio) return;

    audio.muted = muted;
    audio.volume = vol;

    if (!playing || muted || vol <= 0) {
      audio.pause();
      return;
    }

    audio
      .play()
      .then(() => {
        needsGestureRef.current = false;
      })
      .catch(() => {
        // Browser autoplay policy requires a user gesture on a cold tab
        needsGestureRef.current = true;
      });
  }, []);

  // Sync background/album audio playback, mute, and volume with turntable state
  useEffect(() => {
    playbackStateRef.current = { isPlaying, isMuted, volume };
    const audio = audioRef.current;
    if (!audio) return;

    audio.muted = isMuted;
    audio.volume = volume;

    if (isPlaying && !isMuted && volume > 0) {
      tryPlayAudio();
    } else {
      needsGestureRef.current = false;
      audio.pause();
    }
  }, [audioSrc, isPlaying, isMuted, volume, tryPlayAudio]);

  // If browser blocked initial autoplay on load, start automatically on the very first interaction
  useEffect(() => {
    const unlockAudio = () => {
      if (!needsGestureRef.current) return;
      tryPlayAudio();
    };

    window.addEventListener("pointerdown", unlockAudio, { passive: true });
    window.addEventListener("touchstart", unlockAudio, { passive: true });
    window.addEventListener("keydown", unlockAudio);
    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("touchstart", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, [tryPlayAudio]);

  const handleAudioError = useCallback(() => {
    if (audioSrc !== DEFAULT_BG_MUSIC) {
      setFailedSrc(audioSrc);
    }
  }, [audioSrc]);

  const handleSelectRecord = useCallback((record: VinylRecord) => {
    setActiveId(record.id);
    setSelectedTrackIdx(0);
    setIsPlaying(true);
  }, []);

  // Return to homepage / default view and revert back to original bg music
  const handleEject = useCallback(() => {
    setActiveId(null);
    setSelectedTrackIdx(0);
    setIsPlaying(true);
  }, []);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const handleStepRecord = useCallback(
    (direction: -1 | 1) => {
      const base = activeIndex >= 0 ? activeIndex : direction === 1 ? -1 : 0;
      const nextIndex =
        (base + direction + VINYL_RECORDS.length) % VINYL_RECORDS.length;
      const nextRecord = VINYL_RECORDS[nextIndex];
      setActiveId(nextRecord.id);
      setSelectedTrackIdx(0);
      setIsPlaying(true);
    },
    [activeIndex]
  );

  // Lower-left rotary knob: play a random item from Web Development & Design or Graphics
  const handleRandomWorkItem = useCallback(() => {
    const workRecords = VINYL_RECORDS.filter(
      (r) => r.id === "web" || r.id === "graphics"
    );
    const allItems = workRecords.flatMap((record) =>
      (record.tracks ?? []).map((_, trackIdx) => ({ record, trackIdx }))
    );
    if (allItems.length === 0) return;

    const candidates = allItems.filter(
      (item) => !(item.record.id === activeId && item.trackIdx === selectedTrackIdx)
    );
    const pool = candidates.length > 0 ? candidates : allItems;
    const pick = pool[Math.floor(Math.random() * pool.length)];

    setActiveId(pick.record.id);
    setSelectedTrackIdx(pick.trackIdx);
    setIsPlaying(true);
  }, [activeId, selectedTrackIdx]);

  // Hit-test pointer position against turntable drop zone (with generous padding)
  const checkOverDeck = useCallback((x: number, y: number) => {
    const rect = turntableBoxRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return false;
    const pad = 28;
    return (
      x >= rect.left - pad &&
      x <= rect.right + pad &&
      y >= rect.top - pad &&
      y <= rect.bottom + pad
    );
  }, []);

  const handlePointerStart = useCallback(
    (record: VinylRecord, e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      didDragRef.current = false;
      const discEl = turntableBoxRef.current?.querySelector("[data-turntable-disc]");
      const discSize = discEl ? Math.round(discEl.getBoundingClientRect().width) : 340;
      pendingDragRef.current = {
        record,
        startX: e.clientX,
        startY: e.clientY,
        discSize,
        active: false,
      };
    },
    []
  );

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const pending = pendingDragRef.current;
      if (!pending) return;

      const dist = Math.hypot(
        e.clientX - pending.startX,
        e.clientY - pending.startY
      );

      if (!pending.active) {
        if (dist < 8) return;
        pending.active = true;
        didDragRef.current = true;
      }

      const isOverDeck = checkOverDeck(e.clientX, e.clientY);
      setDragState({
        record: pending.record,
        x: e.clientX,
        y: e.clientY,
        isOverDeck,
        discSize: pending.discSize,
      });
    };

    const onPointerUp = (e: PointerEvent) => {
      const pending = pendingDragRef.current;
      if (!pending) return;
      pendingDragRef.current = null;

      if (pending.active) {
        const droppedOnDeck = checkOverDeck(e.clientX, e.clientY);
        setDragState(null);
        if (droppedOnDeck) {
          handleSelectRecord(pending.record);
        }
        // Reset drag guard on next tick so trailing click is ignored
        setTimeout(() => {
          didDragRef.current = false;
        }, 0);
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [checkOverDeck, handleSelectRecord]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInteractive =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "BUTTON" ||
        target?.tagName === "A";

      if (e.key === "Escape" && activeId) {
        handleEject();
      } else if (e.key === " " && !isInteractive) {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === "ArrowLeft" && activeId && !isInteractive) {
        handleStepRecord(-1);
      } else if (e.key === "ArrowRight" && activeId && !isInteractive) {
        handleStepRecord(1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeId, handleEject, handleTogglePlay, handleStepRecord]);

  return (
    <main className="relative h-dvh w-full overflow-hidden flex flex-col">
      {/* Background & album music player — defaults to public/audio/bg-music.mp3 */}
      <audio
        ref={audioRef}
        src={audioSrc}
        autoPlay={!isMuted}
        muted={isMuted}
        loop
        preload="auto"
        onCanPlay={tryPlayAudio}
        onError={handleAudioError}
      />

      <MinimalHeader
        activeRecord={activeRecord}
        isPlaying={isPlaying}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onReset={handleEject}
      />

      {/* Main stage: Shelf/Showcase on left, Turntable gliding half off-right while playing */}
      <section
        className={`relative flex-1 min-h-0 w-full pt-1 flex items-center overflow-visible ${
          isShowcaseOpen
            ? "max-w-[1680px] mx-auto px-6 sm:px-10 lg:px-20 xl:px-28 pb-12"
            : "px-6 sm:px-10 lg:px-20 xl:px-28 pb-0"
        }`}
      >
        {/* LEFT STAGE: Expands smoothly when a record is playing */}
        <motion.div
          layout
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className={`relative z-20 min-w-0 h-full max-h-full flex items-stretch justify-center lg:justify-start ${
            isShowcaseOpen
              ? "w-full lg:w-[calc(100%-360px)] xl:w-[calc(100%-440px)] overflow-hidden"
              : "w-full lg:w-[50%] xl:w-[49%] overflow-visible"
          }`}
        >
          <AnimatePresence mode="wait">
            {activeRecord ? (
              <RecordSleeveView
                key={activeRecord.id}
                record={activeRecord}
                selectedTrackIdx={selectedTrackIdx}
                onSelectTrack={setSelectedTrackIdx}
                onClose={handleEject}
                onPrev={() => handleStepRecord(-1)}
                onNext={() => handleStepRecord(1)}
              />
            ) : (
              <VinylShelf
                key="shelf"
                records={VINYL_RECORDS}
                activeId={activeId}
                draggingId={dragState?.record.id ?? null}
                onSelect={handleSelectRecord}
                onPointerStart={handlePointerStart}
                didDragRef={didDragRef}
              />
            )}
          </AnimatePresence>
        </motion.div>

        {/* RIGHT STAGE: Turntable vertically centered with drag hint underneath; slides half off-right while playing */}
        <motion.div
          animate={{
            x: isShowcaseOpen ? "42%" : "0%",
          }}
          transition={{
            duration: 0.72,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="hidden lg:flex fixed lg:absolute right-6 sm:right-10 lg:right-20 xl:right-28 top-[47%] -translate-y-1/2 z-10 w-[min(48vw,780px,calc(68dvh*4/3))] flex-col items-end"
        >
          <div ref={turntableBoxRef} className="w-full flex items-center justify-end">
            <Turntable
              activeRecord={activeRecord}
              isPlaying={isPlaying}
              volume={volume}
              isMuted={isMuted}
              isDropTarget={Boolean(dragState?.isOverDeck)}
              onTogglePlay={handleTogglePlay}
              onRandomWork={handleRandomWorkItem}
              onVolumeChange={setVolume}
              onEject={handleEject}
            />
          </div>

          {/* Drag / click instruction directly below turntable */}
          <div
            className={`absolute top-full left-0 right-0 mt-4 flex items-center justify-center gap-2 text-[var(--ink)] transition-opacity duration-300 ${
              isShowcaseOpen ? "opacity-0 pointer-events-none" : "opacity-100"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-accent shrink-0" />
            <p className="font-sans font-semibold text-[16px] tracking-tight">
              drag a vinyl record onto the turntable
              <span className="font-normal text-[var(--muted)]"> — or click a sleeve to play</span>
            </p>
          </div>
        </motion.div>

        {/* Lower-right footer anchored below the turntable */}
        <footer className="hidden lg:flex fixed lg:absolute right-6 sm:right-10 lg:right-20 xl:right-28 bottom-5 sm:bottom-6 z-30 items-center justify-end gap-3.5 sm:gap-5 text-[16px] text-[var(--muted)]">
          <span className="font-mono tracking-tight">
            © 2026 All Rights Reserved
          </span>
          <span aria-hidden="true" className="opacity-35">·</span>
          <a
            href="mailto:lovelsiron.designs@gmail.com"
            className="font-sans font-medium text-[var(--ink)]/85 hover:text-accent transition-colors"
          >
            lovelsiron.designs@gmail.com
          </a>
          <span aria-hidden="true" className="opacity-35">·</span>
          <div className="flex items-center gap-3">
            <a
              href="https://www.linkedin.com/in/lovellsiron/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="text-[var(--ink)]/80 hover:text-accent transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-4 h-4 xl:w-[18px] xl:h-[18px]"
                aria-hidden="true"
              >
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
            <a
              href="https://www.behance.net/lovel_designs"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Behance"
              title="Behance"
              className="text-[var(--ink)]/80 hover:text-accent transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-[18px] h-[18px] xl:w-5 xl:h-5"
                aria-hidden="true"
              >
                <path d="M22 7h-7v-2h7v2zm1.726 10c-.442 1.297-2.029 3-5.101 3-3.074 0-5.564-1.729-5.564-5.675 0-3.91 2.325-5.92 5.466-5.92 3.082 0 4.964 1.782 5.375 4.426.078.506.109 1.188.095 2.14H15.97c.13 3.211 3.483 3.312 4.588 2.029h3.168zm-7.686-4h4.965c-.105-1.547-1.136-2.219-2.477-2.219-1.466 0-2.277.768-2.488 2.219zm-9.574 6.988H0V5.021h6.953c5.476.081 5.58 5.444 2.72 6.906 3.461 1.26 3.577 8.061-3.207 8.061zM3 11h3.584c2.508 0 2.906-3-.312-3H3v3zm3.391 3H3v3.016h3.341c3.055 0 2.868-3.016.05-3.016z" />
              </svg>
            </a>
          </div>
        </footer>
      </section>

      {/* Floating dragged vinyl disc preview following cursor */}
      <AnimatePresence>
        {dragState && (
          <motion.div
            key="drag-disc"
            initial={{ scale: 0.75, opacity: 0.6 }}
            animate={{
              scale: 1,
              opacity: 1,
              rotate: dragState.isOverDeck ? 12 : -6,
            }}
            exit={{ scale: 0.65, opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2"
            style={{
              left: dragState.x,
              top: dragState.y,
              width: dragState.discSize,
              height: dragState.discSize,
            }}
          >
            <VinylPeekDisc
              accent={dragState.record.labelTint}
              cover={dragState.record.cover}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
