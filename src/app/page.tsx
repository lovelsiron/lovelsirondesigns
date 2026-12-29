"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { VINYL_RECORDS, VinylRecord } from "@/data/records";
import MinimalHeader from "@/components/MinimalHeader";
import VinylShelf, { VinylPeekDisc } from "@/components/VinylShelf";
import RecordSleeveView from "@/components/RecordSleeveView";
import Turntable from "@/components/Turntable";
import NowPlayingBar from "@/components/NowPlayingBar";
import { playVinylSnapSfx, playWebThwipSfx } from "@/lib/vinylAudioSfx";

interface DragState {
  record: VinylRecord;
  x: number;
  y: number;
  isOverDeck: boolean;
  discSize: number;
}

interface SnapState {
  record: VinylRecord;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  discSize: number;
}

type DeckPhase = "idle" | "snapping" | "armDrop" | "slideRight" | "moveUp" | "ready";

const DEFAULT_BG_MUSIC = "/audio/bg-music.mp3";

// Precomputed classic circular spider-web geometry (12 spokes + 5 scalloped rings) centered at (200, 200)
const WEB_SPOKE_ANGLES = Array.from({ length: 12 }, (_, i) => (i * Math.PI * 2) / 12);
const WEB_SPOKE_PATHS = WEB_SPOKE_ANGLES.map((a) => {
  const x = (200 + Math.cos(a) * 192).toFixed(1);
  const y = (200 + Math.sin(a) * 192).toFixed(1);
  return `M 200 200 L ${x} ${y}`;
});
const WEB_RING_RADII = [38, 76, 114, 152, 188];
const WEB_RING_PATHS = WEB_RING_RADII.map((r) => {
  let d = "";
  for (let i = 0; i < WEB_SPOKE_ANGLES.length; i++) {
    const a1 = WEB_SPOKE_ANGLES[i];
    const a2 = WEB_SPOKE_ANGLES[(i + 1) % WEB_SPOKE_ANGLES.length];
    const mid = a1 + Math.PI / 12;
    const x1 = (200 + Math.cos(a1) * r).toFixed(1);
    const y1 = (200 + Math.sin(a1) * r).toFixed(1);
    const cx = (200 + Math.cos(mid) * (r * 0.86)).toFixed(1);
    const cy = (200 + Math.sin(mid) * (r * 0.86)).toFixed(1);
    const x2 = (200 + Math.cos(a2) * r).toFixed(1);
    const y2 = (200 + Math.sin(a2) * r).toFixed(1);
    d += i === 0 ? `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}` : ` Q ${cx} ${cy} ${x2} ${y2}`;
  }
  return d + " Z";
});

export default function Home() {
  const [activeId, setActiveId] = useState<VinylRecord["id"] | null>(null);
  const [selectedTrackIdx, setSelectedTrackIdx] = useState(0);
  const [deckPhase, setDeckPhase] = useState<DeckPhase>("idle");
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.2);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isCoverModalOpen, setIsCoverModalOpen] = useState(false);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [snapState, setSnapState] = useState<SnapState | null>(null);
  const [snapBurst, setSnapBurst] = useState<{ id: number; x: number; y: number } | null>(null);
  const [webThwipId, setWebThwipId] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const needsGestureRef = useRef(false);
  const playbackStateRef = useRef({ isPlaying: true, isMuted: false, volume: 0.2 });
  const choreographyTimersRef = useRef<number[]>([]);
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
  const isTurntableRight =
    deckPhase === "slideRight" || deckPhase === "moveUp" || deckPhase === "ready";
  const isTurntableUp = deckPhase === "moveUp" || deckPhase === "ready";
  const isShowcaseOpen = isTurntableUp && activeRecord !== null;
  const isSpotifyVisible = deckPhase === "ready" && activeRecord !== null;
  const isHandlingDisc = dragState !== null || snapState !== null;
  const effectiveIsPlaying = isPlaying && !isHandlingDisc;
  const desiredAudioSrc = activeRecord?.audio ?? DEFAULT_BG_MUSIC;
  const audioSrc = desiredAudioSrc === failedSrc ? DEFAULT_BG_MUSIC : desiredAudioSrc;

  const clearChoreographyTimers = useCallback(() => {
    for (const id of choreographyTimersRef.current) {
      window.clearTimeout(id);
    }
    choreographyTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearChoreographyTimers();
  }, [clearChoreographyTimers]);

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
    playbackStateRef.current = { isPlaying: effectiveIsPlaying, isMuted, volume };
    const audio = audioRef.current;
    if (!audio) return;

    audio.muted = isMuted;
    audio.volume = volume;

    if (effectiveIsPlaying && !isMuted && volume > 0) {
      tryPlayAudio();
    } else {
      needsGestureRef.current = false;
      audio.pause();
    }
  }, [audioSrc, effectiveIsPlaying, isMuted, volume, tryPlayAudio]);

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

  // Choreographed entry sequence: seat vinyl & drop tonearm -> once arm is on vinyl, slide right -> move up -> reveal Spotify player
  const runDeckOpenSequence = useCallback(
    (record: VinylRecord, trackIdx = 0, withSnapDelayMs = 0) => {
      clearChoreographyTimers();

      const startArmDrop = () => {
        setSnapState(null);
        setActiveId(record.id);
        setSelectedTrackIdx(trackIdx);
        setCurrentTime(0);
        setDuration(0);
        setIsCoverModalOpen(false);
        setIsPlaying(true);
        setDeckPhase("armDrop");

        // Wait until tonearm has swung onto the spinning vinyl (playing) -> then slide smoothly right
        const rightTimer = window.setTimeout(() => {
          setSnapBurst(null);
          setDeckPhase("slideRight");

          // After turntable slides smoothly right -> fire web THWIP! & glide smoothly up aligned with window
          const upTimer = window.setTimeout(() => {
            const { volume: vol, isMuted: muted } = playbackStateRef.current;
            playWebThwipSfx(vol, muted);
            setWebThwipId(Date.now());
            setDeckPhase("moveUp");

            const thwipClearTimer = window.setTimeout(() => {
              setWebThwipId(null);
            }, 1450);
            choreographyTimersRef.current.push(thwipClearTimer);

            // After turntable glides up & circular web smoothly materializes into window -> reveal Spotify player below
            const readyTimer = window.setTimeout(() => {
              setDeckPhase("ready");
            }, 1160);
            choreographyTimersRef.current.push(readyTimer);
          }, 500);
          choreographyTimersRef.current.push(upTimer);
        }, 620);
        choreographyTimersRef.current.push(rightTimer);
      };

      if (withSnapDelayMs > 0) {
        const snapTimer = window.setTimeout(startArmDrop, withSnapDelayMs);
        choreographyTimersRef.current.push(snapTimer);
      } else {
        startArmDrop();
      }
    },
    [clearChoreographyTimers]
  );

  const handleDropOnDeck = useCallback(
    (record: VinylRecord, dropX: number, dropY: number, fallbackSize: number) => {
      clearChoreographyTimers();
      const { volume: vol, isMuted: muted } = playbackStateRef.current;
      playVinylSnapSfx(vol, muted);

      const discEl = turntableBoxRef.current?.querySelector("[data-turntable-disc]");
      const rect = discEl?.getBoundingClientRect();

      if (rect && rect.width > 0) {
        const toX = rect.left + rect.width / 2;
        const toY = rect.top + rect.height / 2;
        const discSize = Math.round(rect.width);

        setDeckPhase("snapping");
        setSnapState({
          record,
          fromX: dropX,
          fromY: dropY,
          toX,
          toY,
          discSize,
        });
        runDeckOpenSequence(record, 0, 420);

        // Pop the Spider-Verse "DROP!" comic burst as the vinyl seats; cleared immediately when move-right starts
        const burstShowTimer = window.setTimeout(() => {
          setSnapBurst({
            id: Date.now(),
            x: toX + discSize * 0.22,
            y: toY - discSize * 0.26,
          });
        }, 110);
        choreographyTimersRef.current.push(burstShowTimer);
      } else {
        setSnapState(null);
        runDeckOpenSequence(record, 0, 0);
      }
      void fallbackSize;
    },
    [clearChoreographyTimers, runDeckOpenSequence]
  );

  const handleSelectRecord = useCallback(
    (record: VinylRecord) => {
      const { volume: vol, isMuted: muted } = playbackStateRef.current;
      playVinylSnapSfx(vol, muted);

      if (deckPhase === "ready") {
        setActiveId(record.id);
        setSelectedTrackIdx(0);
        setCurrentTime(0);
        setDuration(0);
        setIsCoverModalOpen(false);
        setIsPlaying(true);
        return;
      }

      runDeckOpenSequence(record, 0, 0);
    },
    [deckPhase, runDeckOpenSequence]
  );

  // Return to homepage / default view and revert back to original bg music
  const handleEject = useCallback(() => {
    clearChoreographyTimers();
    setSnapState(null);
    setSnapBurst(null);
    setWebThwipId(null);
    setDeckPhase("idle");
    setActiveId(null);
    setSelectedTrackIdx(0);
    setCurrentTime(0);
    setDuration(0);
    setIsCoverModalOpen(false);
    setIsPlaying(true);
  }, [clearChoreographyTimers]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const handleSeek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = time;
    setCurrentTime(time);
  }, []);

  const handleStepRecord = useCallback(
    (direction: -1 | 1) => {
      const base = activeIndex >= 0 ? activeIndex : direction === 1 ? -1 : 0;
      const nextIndex =
        (base + direction + VINYL_RECORDS.length) % VINYL_RECORDS.length;
      const nextRecord = VINYL_RECORDS[nextIndex];
      setActiveId(nextRecord.id);
      setSelectedTrackIdx(0);
      setCurrentTime(0);
      setDuration(0);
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

    if (deckPhase === "ready") {
      setActiveId(pick.record.id);
      setSelectedTrackIdx(pick.trackIdx);
      if (pick.record.id !== activeId) {
        setCurrentTime(0);
        setDuration(0);
      }
      setIsPlaying(true);
    } else {
      const { volume: vol, isMuted: muted } = playbackStateRef.current;
      playVinylSnapSfx(vol, muted);
      runDeckOpenSequence(pick.record, pick.trackIdx, 0);
    }
  }, [activeId, selectedTrackIdx, deckPhase, runDeckOpenSequence]);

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
          handleDropOnDeck(pending.record, e.clientX, e.clientY, pending.discSize);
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
  }, [checkOverDeck, handleDropOnDeck]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInteractive =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "BUTTON" ||
        target?.tagName === "A";

      if (e.key === "Escape") {
        if (isCoverModalOpen) {
          setIsCoverModalOpen(false);
        } else if (activeId) {
          handleEject();
        }
      } else if (e.key === " " && !isInteractive) {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === "ArrowLeft" && activeId && !isInteractive && !isCoverModalOpen) {
        handleStepRecord(-1);
      } else if (e.key === "ArrowRight" && activeId && !isInteractive && !isCoverModalOpen) {
        handleStepRecord(1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeId, isCoverModalOpen, handleEject, handleTogglePlay, handleStepRecord]);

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
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          setDuration(Number.isFinite(el.duration) ? el.duration : 0);
          setCurrentTime(el.currentTime || 0);
        }}
        onDurationChange={(e) => {
          const el = e.currentTarget;
          setDuration(Number.isFinite(el.duration) ? el.duration : 0);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime || 0);
        }}
        onError={handleAudioError}
      />

      <MinimalHeader
        activeRecord={activeRecord}
        isPlaying={effectiveIsPlaying}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onReset={handleEject}
      />

      {/* Main stage: Shelf/Showcase on left, Turntable + Now Playing bar on right */}
      <section
        className={`relative flex-1 min-h-0 w-full px-6 sm:px-10 lg:px-20 xl:px-28 flex items-center overflow-visible ${
          isShowcaseOpen ? "pt-4 pb-20 lg:pb-24" : "pt-1 pb-0"
        }`}
      >
        {/* LEFT STAGE: Expands smoothly when a record is playing, flush with header logo & generous gap before turntable */}
        <motion.div
          layout
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className={`relative z-20 min-w-0 h-full max-h-full flex items-stretch justify-start overflow-visible ${
            isShowcaseOpen
              ? "w-full lg:w-[calc(100%-min(48vw,780px,68dvh*4/3)*0.66-56px)] xl:w-[calc(100%-min(48vw,780px,68dvh*4/3)*0.66-72px)]"
              : "w-full lg:w-[50%] xl:w-[49%]"
          }`}
        >
          <AnimatePresence mode="wait">
            {isShowcaseOpen && activeRecord ? (
              <RecordSleeveView
                key={activeRecord.id}
                record={activeRecord}
                selectedTrackIdx={selectedTrackIdx}
                onSelectTrack={setSelectedTrackIdx}
                onClose={handleEject}
                onPrev={() => handleStepRecord(-1)}
                onNext={() => handleStepRecord(1)}
              />
            ) : deckPhase === "slideRight" ? (
              <div key="transition-gap" className="w-full h-full" />
            ) : (
              <VinylShelf
                key="shelf"
                records={VINYL_RECORDS}
                activeId={activeId}
                draggingId={dragState?.record.id ?? snapState?.record.id ?? null}
                onSelect={handleSelectRecord}
                onPointerStart={handlePointerStart}
                didDragRef={didDragRef}
              />
            )}
          </AnimatePresence>

          {/* Spider-Verse circular web shot from the left that weaves outward & smoothly materializes into the opened window */}
          <AnimatePresence>
            {webThwipId !== null && (
              <motion.div
                key={webThwipId}
                initial={{ opacity: 1 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.28, ease: "easeOut" } }}
                className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible select-none"
              >
                {/* Incoming taut silk strand shooting smoothly in from the left edge straight to center */}
                <svg
                  viewBox="0 0 500 200"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute right-1/2 top-1/2 -translate-y-1/2 w-[calc(50%+160px)] h-[140px] overflow-visible"
                >
                  <motion.path
                    d="M 0 115 Q 240 85 500 100"
                    fill="none"
                    stroke="#111111"
                    strokeWidth="5"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0.95 }}
                    animate={{ pathLength: 1, opacity: [0.95, 0.95, 0] }}
                    transition={{
                      pathLength: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
                      opacity: { duration: 0.78, times: [0, 0.55, 1], ease: "easeOut" },
                    }}
                  />
                  <motion.path
                    d="M 0 115 Q 240 85 500 100"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 1 }}
                    animate={{ pathLength: 1, opacity: [1, 1, 0] }}
                    transition={{
                      pathLength: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
                      opacity: { duration: 0.78, times: [0, 0.55, 1], ease: "easeOut" },
                    }}
                  />
                </svg>

                {/* Full circular spider-web weaving outward in sync as the window morphs out of it */}
                <motion.svg
                  viewBox="0 0 400 400"
                  aria-hidden="true"
                  initial={{ scale: 0.08, rotate: -14, opacity: 0 }}
                  animate={{
                    scale: [0.08, 0.72, 1.18, 1.42],
                    rotate: [-14, -2, 4, 8],
                    opacity: [0, 1, 0.85, 0],
                  }}
                  transition={{
                    duration: 1.18,
                    delay: 0.14,
                    times: [0, 0.32, 0.68, 1],
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="w-[min(90%,560px)] aspect-square overflow-visible"
                >
                  {/* Radial spokes shooting outward from center */}
                  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                    {WEB_SPOKE_PATHS.map((d, i) => (
                      <motion.path
                        key={`s-ink-${i}`}
                        d={d}
                        stroke="#111111"
                        strokeWidth="4.2"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{
                          duration: 0.32,
                          delay: 0.14 + (i % 3) * 0.02,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    ))}
                    {WEB_SPOKE_PATHS.map((d, i) => (
                      <motion.path
                        key={`s-silk-${i}`}
                        d={d}
                        stroke="#ffffff"
                        strokeWidth="2.1"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{
                          duration: 0.32,
                          delay: 0.14 + (i % 3) * 0.02,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    ))}
                  </g>

                  {/* Concentric scalloped web rings weaving outward in sync with the expanding window */}
                  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                    {WEB_RING_PATHS.map((d, i) => (
                      <motion.path
                        key={`r-ink-${i}`}
                        d={d}
                        stroke="#111111"
                        strokeWidth={i === 4 ? "4.6" : "3.4"}
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{
                          pathLength: { duration: 0.34, delay: 0.2 + i * 0.05, ease: [0.22, 1, 0.36, 1] },
                          opacity: { duration: 0.16, delay: 0.2 + i * 0.05 },
                        }}
                      />
                    ))}
                    {WEB_RING_PATHS.map((d, i) => (
                      <motion.path
                        key={`r-silk-${i}`}
                        d={d}
                        stroke={i === 2 ? "#E4062F" : "#ffffff"}
                        strokeWidth={i === 4 ? "2.4" : "1.8"}
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{
                          pathLength: { duration: 0.34, delay: 0.2 + i * 0.05, ease: [0.22, 1, 0.36, 1] },
                          opacity: { duration: 0.16, delay: 0.2 + i * 0.05 },
                        }}
                      />
                    ))}
                  </g>

                  {/* Center web splat node */}
                  <motion.circle
                    cx="200"
                    cy="200"
                    r="8"
                    fill="#ffffff"
                    stroke="#111111"
                    strokeWidth="3"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.22, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                  />
                </motion.svg>

                {/* Spider-Verse "THWIP!" comic burst popping near the left launch */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.35, rotate: -15, x: -24 }}
                  animate={{
                    opacity: [0, 1, 1, 0],
                    scale: [0.35, 1.12, 1, 0.88],
                    rotate: -7,
                    x: 0,
                  }}
                  transition={{ duration: 0.92, times: [0, 0.18, 0.7, 1], ease: [0.22, 1, 0.36, 1] }}
                  style={{ left: "14%", top: "46%" }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 translate-x-[4px] translate-y-[4px] bg-[#E4062F] border-2 border-[#111111]"
                  />
                  <div
                    className="relative px-3.5 py-1.5 border-[2.5px] border-[#111111] shadow-[4px_4px_0_#111111] font-sans font-black italic uppercase text-base xl:text-lg leading-none tracking-[0.04em] text-[#111111] whitespace-nowrap"
                    style={{
                      backgroundColor: "#FDE018",
                      backgroundImage:
                        "radial-gradient(rgba(218, 128, 0, 0.36) 1.1px, transparent 1.1px)",
                      backgroundSize: "5px 5px",
                    }}
                  >
                    THWIP!
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* RIGHT STAGE: Drop disc -> slide smoothly right -> glide smoothly up aligned with left window */}
        <div
          style={{
            top: isTurntableUp
              ? "calc(0% + 16px)"
              : "calc(47% - min(48vw, 780px, 68dvh * 4 / 3) * 0.375)",
            transition: "top 520ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="hidden lg:flex fixed lg:absolute right-6 sm:right-10 lg:right-20 xl:right-28 z-10 w-[min(48vw,780px,calc(68dvh*4/3))] flex-col items-end"
        >
          <motion.div
            animate={{
              x: isTurntableRight ? "34%" : "0%",
            }}
            transition={{
              duration: 0.5,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="w-full flex flex-col items-end"
          >
            <div ref={turntableBoxRef} className="w-full flex items-center justify-end">
              <Turntable
                activeRecord={activeRecord}
                isPlaying={effectiveIsPlaying}
                isHandlingDisc={isHandlingDisc}
                volume={volume}
                isMuted={isMuted}
                isDropTarget={Boolean(dragState?.isOverDeck)}
                onTogglePlay={handleTogglePlay}
                onRandomWork={handleRandomWorkItem}
                onVolumeChange={setVolume}
                onEject={handleEject}
              />
            </div>

            {/* Drag / click instruction directly below turntable on homepage */}
            <div
              className={`absolute top-full left-0 right-0 mt-4 flex items-center justify-center gap-2 text-[var(--ink)] transition-opacity duration-300 ${
                deckPhase !== "idle" ? "opacity-0 pointer-events-none" : "opacity-100"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-accent shrink-0" />
              <p className="font-sans font-semibold text-[16px] tracking-tight">
                drag a vinyl record onto the turntable
                <span className="font-normal text-[var(--muted)]"> — or click a sleeve to play</span>
              </p>
            </div>
          </motion.div>
        </div>

        {/* Spotify-style Now Playing bar — appears smoothly AFTER turntable slides right and glides up */}
        <AnimatePresence>
          {isSpotifyVisible && activeRecord && (
            <motion.div
              key="now-playing-bar"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
              className="hidden lg:block fixed lg:absolute right-5 xl:right-7 bottom-20 lg:bottom-24 z-20 w-[calc(min(48vw,780px,68dvh*4/3)*0.66+60px)] xl:w-[calc(min(48vw,780px,68dvh*4/3)*0.66+84px)]"
            >
              <NowPlayingBar
                record={activeRecord}
                isPlaying={isPlaying}
                currentTime={currentTime}
                duration={duration}
                volume={volume}
                isMuted={isMuted}
                onTogglePlay={handleTogglePlay}
                onSeek={handleSeek}
                onVolumeChange={setVolume}
                onToggleMute={handleToggleMute}
                onOpenCover={() => setIsCoverModalOpen(true)}
              />
            </motion.div>
          )}
        </AnimatePresence>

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
            exit={{
              scale: snapState ? 1 : 0.65,
              opacity: 0,
              transition: { duration: snapState ? 0 : 0.14 },
            }}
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

      {/* Animated snap-onto-platter disc when dropped on the turntable */}
      <AnimatePresence>
        {snapState && (
          <motion.div
            key="snap-disc"
            initial={{
              left: snapState.fromX,
              top: snapState.fromY,
              rotate: 12,
              scale: 1.05,
              opacity: 1,
            }}
            animate={{
              left: snapState.toX,
              top: snapState.toY,
              rotate: 0,
              scale: [1.05, 0.96, 1],
              opacity: 1,
            }}
            exit={{ opacity: 0, transition: { duration: 0.05 } }}
            transition={{
              left: { type: "spring", stiffness: 250, damping: 24, mass: 0.85 },
              top: { type: "spring", stiffness: 250, damping: 24, mass: 0.85 },
              rotate: { type: "spring", stiffness: 220, damping: 22 },
              scale: { duration: 0.36, times: [0, 0.72, 1], ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.12 },
            }}
            className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2"
            style={{
              width: snapState.discSize,
              height: snapState.discSize,
            }}
          >
            <VinylPeekDisc
              accent={snapState.record.labelTint}
              cover={snapState.record.cover}
            />
          </motion.div>
        )}
      </AnimatePresence>
      {/* Spider-Verse comic-book "SNAP!" action burst when vinyl locks onto the platter */}
      <AnimatePresence>
        {snapBurst && (
          <motion.div
            key={snapBurst.id}
            initial={{ opacity: 0, scale: 0.3, rotate: -18, y: 10 }}
            animate={{ opacity: 1, scale: [0.3, 1.18, 1], rotate: -7, y: 0 }}
            exit={{ opacity: 0, scale: 0.78, transition: { duration: 0.08 } }}
            transition={{
              scale: { duration: 0.28, times: [0, 0.62, 1], ease: [0.22, 1, 0.36, 1] },
              rotate: { type: "spring", stiffness: 420, damping: 20 },
              opacity: { duration: 0.16 },
            }}
            style={{ left: snapBurst.x, top: snapBurst.y }}
            className="pointer-events-none fixed z-[60] -translate-x-1/2 -translate-y-1/2 select-none"
          >
            {/* Radiating comic impact sparks */}
            <svg
              viewBox="0 0 180 100"
              aria-hidden="true"
              className="pointer-events-none absolute -inset-7 w-[calc(100%+56px)] h-[calc(100%+56px)] overflow-visible"
            >
              <line x1="22" y1="22" x2="4" y2="8" stroke="#111111" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="154" y1="18" x2="174" y2="4" stroke="#E4062F" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="162" y1="54" x2="184" y2="56" stroke="#111111" strokeWidth="3" strokeLinecap="round" />
              <line x1="150" y1="84" x2="168" y2="98" stroke="#E4062F" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="24" y1="80" x2="8" y2="94" stroke="#E4062F" strokeWidth="3" strokeLinecap="round" />
              <line x1="90" y1="10" x2="92" y2="-6" stroke="#111111" strokeWidth="3" strokeLinecap="round" />
            </svg>

            {/* Offset crimson comic accent plate behind the yellow halftone box */}
            <span
              aria-hidden="true"
              className="absolute inset-0 translate-x-[5px] translate-y-[5px] bg-[#E4062F] border-[2.5px] border-[#111111]"
            />

            {/* Spider-Verse yellow halftone comic action bubble */}
            <div
              className="relative px-4 py-2 border-[3px] border-[#111111] shadow-[4px_4px_0_#111111] font-sans font-black italic uppercase text-xl xl:text-2xl leading-none tracking-[0.04em] text-[#111111] whitespace-nowrap"
              style={{
                backgroundColor: "#FDE018",
                backgroundImage:
                  "radial-gradient(rgba(218, 128, 0, 0.38) 1.2px, transparent 1.2px)",
                backgroundSize: "6px 6px",
              }}
            >
              DROP!
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enlarged album cover lightbox modal */}
      <AnimatePresence>
        {isCoverModalOpen && activeRecord && (
          <motion.div
            key="cover-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsCoverModalOpen(false)}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 cursor-zoom-out"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[min(86vw,540px)] cursor-default"
            >
              <button
                type="button"
                onClick={() => setIsCoverModalOpen(false)}
                aria-label="Close album cover preview"
                className="absolute -top-11 right-0 h-9 w-9 rounded-full bg-white/15 hover:bg-[#E4062F] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={18} strokeWidth={2.4} />
              </button>
              <div className="w-full aspect-square overflow-hidden rounded-[12px] border border-white/15 bg-[#161616] shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeRecord.cover}
                  alt={activeRecord.title}
                  className="w-full h-full object-cover"
                  draggable={false}
                />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-4 text-white">
                <span className="font-display font-bold text-base sm:text-lg uppercase tracking-wide truncate">
                  {activeRecord.title}
                </span>
                <span className="font-sans text-sm text-white/65 shrink-0">
                  lovel
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
