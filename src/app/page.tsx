"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { VINYL_RECORDS, VinylRecord } from "@/data/records";
import MinimalHeader from "@/components/MinimalHeader";
import VinylShelf, { VinylPeekDisc } from "@/components/VinylShelf";
import RecordSleeveView from "@/components/RecordSleeveView";
import Turntable from "@/components/Turntable";
import NowPlayingBar from "@/components/NowPlayingBar";
import SpiderWebFan from "@/components/SpiderWebFan";
import Cover3DModal from "@/components/Cover3DModal";
import SpiderVersePortalLoader from "@/components/SpiderVersePortalLoader";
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

type DeckPhase =
  | "idle"
  | "snapping"
  | "armDrop"
  | "slideRight"
  | "moveUp"
  | "pullWindow"
  | "ready"
  | "exitWindow"
  | "exitSpotify"
  | "exitDown";

const BG_MUSIC_TRACKS = [
  "/audio/bg-music.mp3",
  "/audio/bg-music2.mp3",
] as const;

// Perceptual volume curve + calmer max ceiling so mastered MP3s sit at a cozy level (20% default ≈ -29 dB)
function toAudioGain(sliderVolume: number): number {
  if (sliderVolume <= 0) return 0;
  return Math.min(0.45, Math.pow(sliderVolume, 1.6) * 0.45);
}

export default function Home() {
  const [activeId, setActiveId] = useState<VinylRecord["id"] | null>(null);
  const [selectedTrackIdx, setSelectedTrackIdx] = useState(0);
  const [deckPhase, setDeckPhase] = useState<DeckPhase>("idle");
  const [isIntroDone, setIsIntroDone] = useState(false);
  const [bgTrackIdx, setBgTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.4);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isCoverModalOpen, setIsCoverModalOpen] = useState(false);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [snapState, setSnapState] = useState<SnapState | null>(null);
  const [snapBurst, setSnapBurst] = useState<{ id: number; x: number; y: number } | null>(null);
  const [webThwipId, setWebThwipId] = useState<number | null>(null);
  const [spotifyThwipId, setSpotifyThwipId] = useState<number | null>(null);
  const [exitWindowThwipId, setExitWindowThwipId] = useState<number | null>(null);
  const [exitSpotifyThwipId, setExitSpotifyThwipId] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const needsGestureRef = useRef(false);
  const playbackStateRef = useRef({ isPlaying: false, isMuted: false, volume: 0.4 });
  const choreographyTimersRef = useRef<number[]>([]);
  const turntableBoxRef = useRef<HTMLDivElement | null>(null);
  const mobileTurntableBoxRef = useRef<HTMLDivElement | null>(null);
  const didDragRef = useRef(false);

  const getVisibleTurntableBox = useCallback(() => {
    const desktop = turntableBoxRef.current;
    if (desktop && desktop.getBoundingClientRect().width > 0) {
      return desktop;
    }
    const mobile = mobileTurntableBoxRef.current;
    if (mobile && mobile.getBoundingClientRect().width > 0) {
      return mobile;
    }
    return desktop ?? mobile;
  }, []);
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
    deckPhase === "slideRight" ||
    deckPhase === "moveUp" ||
    deckPhase === "pullWindow" ||
    deckPhase === "ready" ||
    deckPhase === "exitWindow" ||
    deckPhase === "exitSpotify" ||
    deckPhase === "exitDown";
  const isTurntableUp =
    deckPhase === "moveUp" ||
    deckPhase === "pullWindow" ||
    deckPhase === "ready" ||
    deckPhase === "exitWindow" ||
    deckPhase === "exitSpotify";
  const isShowcaseOpen =
    (deckPhase === "pullWindow" || deckPhase === "ready") && activeRecord !== null;
  const isSpotifyVisible =
    (deckPhase === "ready" || deckPhase === "exitWindow") && activeRecord !== null;
  const isTransitionBlankLeft =
    deckPhase === "slideRight" ||
    deckPhase === "moveUp" ||
    deckPhase === "exitWindow" ||
    deckPhase === "exitSpotify" ||
    deckPhase === "exitDown";
  const isHandlingDisc = dragState !== null || snapState !== null;
  const effectiveIsPlaying = isIntroDone && isPlaying && !isHandlingDisc;
  const handleIntroComplete = useCallback(() => {
    setIsIntroDone(true);
  }, []);
  const currentBgTrack = BG_MUSIC_TRACKS[bgTrackIdx];
  const desiredAudioSrc = activeRecord?.audio ?? currentBgTrack;
  const isPlayingBgMusic =
    activeRecord === null || desiredAudioSrc === failedSrc;
  const audioSrc = isPlayingBgMusic ? currentBgTrack : desiredAudioSrc;

  // Randomly pick starting homepage track (bg-music.mp3 or bg-music2.mp3) on client load
  useEffect(() => {
    const id = window.setTimeout(() => {
      setBgTrackIdx(Math.random() < 0.5 ? 0 : 1);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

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
    audio.volume = toAudioGain(vol);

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
    audio.volume = toAudioGain(volume);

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
    if (!isPlayingBgMusic) {
      setFailedSrc(audioSrc);
    } else if (audioSrc !== BG_MUSIC_TRACKS[0]) {
      setBgTrackIdx(0);
    }
  }, [audioSrc, isPlayingBgMusic]);

  const handleAudioEnded = useCallback(() => {
    if (isPlayingBgMusic) {
      setBgTrackIdx((prev) => (prev + 1) % BG_MUSIC_TRACKS.length);
    }
  }, [isPlayingBgMusic]);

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

        // On phones & portrait tablets (< 1024px), open showcase smoothly right after the arm drops onto the bottom turntable
        if (window.innerWidth < 1024) {
          const mobileOpenTimer = window.setTimeout(() => {
            setSnapBurst(null);
            const { volume: vol, isMuted: muted } = playbackStateRef.current;
            playWebThwipSfx(vol, muted);
            setDeckPhase("ready");
          }, 480);
          choreographyTimersRef.current.push(mobileOpenTimer);
          return;
        }

        // Desktop (>= 1024px): Wait until tonearm has swung onto the spinning vinyl (playing) -> web-thwip vinyl shelf off-left while turntable slides right
        const rightTimer = window.setTimeout(() => {
          setSnapBurst(null);
          const { volume: shelfVol, isMuted: shelfMuted } = playbackStateRef.current;
          playWebThwipSfx(shelfVol, shelfMuted);
          setExitWindowThwipId(Date.now());
          setDeckPhase("slideRight");

          const shelfThwipClear = window.setTimeout(() => {
            setExitWindowThwipId(null);
          }, 980);
          choreographyTimersRef.current.push(shelfThwipClear);

          // After turntable slides smoothly right -> glide smoothly up to top-right
          const upTimer = window.setTimeout(() => {
            setDeckPhase("moveUp");

            // Wait until turntable is completely settled at top-right -> fire BOTH web-thwips simultaneously for window & Spotify player
            const pullBothTimer = window.setTimeout(() => {
              const { volume: vol, isMuted: muted } = playbackStateRef.current;
              playWebThwipSfx(vol, muted);
              const ts = Date.now();
              setWebThwipId(ts);
              setSpotifyThwipId(ts + 1);
              setDeckPhase("ready");

              const clearBothThwips = window.setTimeout(() => {
                setWebThwipId(null);
                setSpotifyThwipId(null);
              }, 850);
              choreographyTimersRef.current.push(clearBothThwips);
            }, 560);
            choreographyTimersRef.current.push(pullBothTimer);
          }, 760);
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

      const activeTurntableBox = getVisibleTurntableBox();
      const discEl = activeTurntableBox?.querySelector("[data-turntable-disc]");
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
    [clearChoreographyTimers, getVisibleTurntableBox, runDeckOpenSequence]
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

  // Return to homepage / default view with reverse web-thwip choreography:
  // pull window left -> pull Spotify down -> glide turntable down -> glide turntable left & revert to BG music
  const handleEject = useCallback(() => {
    if (
      deckPhase === "exitWindow" ||
      deckPhase === "exitSpotify" ||
      deckPhase === "exitDown"
    ) {
      return;
    }

    clearChoreographyTimers();
    setSnapState(null);
    setSnapBurst(null);
    setWebThwipId(null);
    setSpotifyThwipId(null);
    setIsCoverModalOpen(false);

    // If not fully opened yet, cleanly snap back to idle
    if (deckPhase !== "ready" && deckPhase !== "pullWindow") {
      setExitWindowThwipId(null);
      setExitSpotifyThwipId(null);
      setDeckPhase("idle");
      setActiveId(null);
      setSelectedTrackIdx(0);
      setCurrentTime(0);
      setDuration(0);
      setIsPlaying(true);
      return;
    }

    // On phones & portrait tablets (< 1024px), return cleanly to the horizontal vinyl stack & bottom turntable
    if (window.innerWidth < 1024) {
      const { volume: vol, isMuted: muted } = playbackStateRef.current;
      playWebThwipSfx(vol, muted);
      setExitWindowThwipId(null);
      setExitSpotifyThwipId(null);
      setDeckPhase("idle");
      setActiveId(null);
      setSelectedTrackIdx(0);
      setCurrentTime(0);
      setDuration(0);
      setIsPlaying(true);
      return;
    }

    const hadSpotify = deckPhase === "ready";
    const { volume: vol, isMuted: muted } = playbackStateRef.current;
    const ts = Date.now();

    // 1. Fire BOTH exit web THWIPs simultaneously: pull album window left & pull Spotify player down
    playWebThwipSfx(vol, muted);
    setExitWindowThwipId(ts);
    if (hadSpotify) {
      setExitSpotifyThwipId(ts + 1);
    }
    setDeckPhase("exitSpotify");

    const clearExitWebs = window.setTimeout(() => {
      setExitWindowThwipId(null);
      setExitSpotifyThwipId(null);
    }, 820);
    choreographyTimersRef.current.push(clearExitWebs);

    // 2. Once both panels are pulled away -> glide turntable smoothly DOWN, then LEFT & revert to BG music
    const downTimer = window.setTimeout(() => {
      setDeckPhase("exitDown");

      const leftTimer = window.setTimeout(() => {
        setDeckPhase("idle");
        setActiveId(null);
        setSelectedTrackIdx(0);
        setCurrentTime(0);
        setDuration(0);
        setIsPlaying(true);
      }, 540);
      choreographyTimersRef.current.push(leftTimer);
    }, 480);
    choreographyTimersRef.current.push(downTimer);
  }, [clearChoreographyTimers, deckPhase]);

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
  const checkOverDeck = useCallback(
    (x: number, y: number) => {
      const rect = getVisibleTurntableBox()?.getBoundingClientRect();
      if (!rect || rect.width === 0) return false;
      const pad = 28;
      return (
        x >= rect.left - pad &&
        x <= rect.right + pad &&
        y >= rect.top - pad &&
        y <= rect.bottom + pad
      );
    },
    [getVisibleTurntableBox]
  );

  const handlePointerStart = useCallback(
    (record: VinylRecord, e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      didDragRef.current = false;
      const discEl = getVisibleTurntableBox()?.querySelector("[data-turntable-disc]");
      const discSize = discEl ? Math.round(discEl.getBoundingClientRect().width) : 220;
      pendingDragRef.current = {
        record,
        startX: e.clientX,
        startY: e.clientY,
        discSize,
        active: false,
      };
    },
    [getVisibleTurntableBox]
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
      {/* Monochrome Spider-Verse hexagonal portal intro loader (~2s) */}
      <SpiderVersePortalLoader onComplete={handleIntroComplete} />

      {/* Background & album music player — starts once intro portal finishes */}
      <audio
        ref={audioRef}
        src={audioSrc}
        muted={isMuted}
        loop={!isPlayingBgMusic}
        preload="auto"
        onCanPlay={tryPlayAudio}
        onEnded={handleAudioEnded}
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

      {/* Main stage: Vertical stack on phones/tablets (horizontal vinyl stack -> bottom turntable); 2-column split on desktop (lg+) */}
      <section
        className={`relative flex-1 min-h-0 w-full px-4 sm:px-8 lg:px-20 xl:px-28 flex flex-col lg:flex-row lg:items-center overflow-visible ${
          isTurntableUp ? "pt-2 pb-2 lg:pt-4 lg:pb-24" : "pt-1 pb-2 lg:pb-0"
        }`}
      >
        {/* LEFT / TOP STAGE: Never resizes while VinylShelf is exiting on desktop */}
        <div
          className={`relative z-20 min-w-0 min-h-0 flex-1 lg:flex-none lg:h-full max-h-full flex items-stretch justify-start overflow-visible ${
            isTurntableUp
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
                onOpenCover={() => setIsCoverModalOpen(true)}
                onClose={handleEject}
                onPrev={() => handleStepRecord(-1)}
                onNext={() => handleStepRecord(1)}
              />
            ) : isTransitionBlankLeft ? (
              <div key="transition-gap" className="w-full h-full" />
            ) : (
              <VinylShelf
                key="shelf"
                records={VINYL_RECORDS}
                activeId={activeId}
                draggingId={dragState?.record.id ?? snapState?.record.id ?? null}
                isIntroDone={isIntroDone}
                onSelect={handleSelectRecord}
                onPointerStart={handlePointerStart}
                didDragRef={didDragRef}
              />
            )}
          </AnimatePresence>

          {/* Horizontal Spider-Man fan web: stem flush on turntable's left edge -> fan tips grip album window's right edge */}
          <AnimatePresence>
            {webThwipId !== null && (
              <motion.div
                key={webThwipId}
                initial={{ opacity: 1 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.2, ease: "easeOut" } }}
                className="pointer-events-none hidden lg:flex items-center justify-end absolute top-0 bottom-0 -right-[56px] xl:-right-[72px] w-[108px] xl:w-[130px] z-30 overflow-visible select-none"
              >
                <SpiderWebFan direction="left" className="w-full h-[220px]" />

                {/* Compact Spider-Verse "THWIP!" burst right at the window's right edge */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.35, rotate: 14, x: 10 }}
                  animate={{
                    opacity: [0, 1, 1, 0],
                    scale: [0.35, 1.12, 1, 0.85],
                    rotate: 6,
                    x: 0,
                  }}
                  transition={{ duration: 0.66, times: [0, 0.22, 0.68, 1], ease: [0.22, 1, 0.36, 1] }}
                  style={{ left: "-6px", top: "48%" }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 translate-x-[4px] translate-y-[4px] bg-[#E4062F] border-2 border-[#111111]"
                  />
                  <div
                    className="relative px-3 py-1 border-[2.5px] border-[#111111] shadow-[3px_3px_0_#111111] font-sans font-black italic uppercase text-sm xl:text-base leading-none tracking-[0.04em] text-[#111111] whitespace-nowrap"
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

          {/* Left-edge web THWIP!: stem flush on viewport left edge -> fan tips grip left edge of vinyl records / album window */}
          <AnimatePresence>
            {exitWindowThwipId !== null && (
              <motion.div
                key={exitWindowThwipId}
                initial={{ opacity: 1 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.2, ease: "easeOut" } }}
                className={`pointer-events-none hidden lg:flex justify-start absolute -left-20 xl:-left-28 w-[124px] xl:w-[160px] z-30 overflow-visible select-none ${
                  deckPhase === "slideRight"
                    ? "bottom-[8%] h-[260px] items-center"
                    : "top-0 bottom-0 items-center"
                }`}
              >
                <SpiderWebFan
                  direction="right"
                  duration={deckPhase === "slideRight" ? 0.96 : 0.72}
                  className="w-full h-[240px]"
                />

                {/* Compact Spider-Verse "THWIP!" burst right at the left edge of the vinyl records / window */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.35, rotate: -14, x: -10 }}
                  animate={{
                    opacity: [0, 1, 1, 0],
                    scale: [0.35, 1.12, 1, 0.85],
                    rotate: -6,
                    x: 0,
                  }}
                  transition={{
                    duration: deckPhase === "slideRight" ? 0.86 : 0.66,
                    times: [0, 0.22, 0.68, 1],
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{ right: "-4px", top: "48%" }}
                  className="absolute translate-x-1/2 -translate-y-1/2"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 translate-x-[4px] translate-y-[4px] bg-[#E4062F] border-2 border-[#111111]"
                  />
                  <div
                    className="relative px-3 py-1 border-[2.5px] border-[#111111] shadow-[3px_3px_0_#111111] font-sans font-black italic uppercase text-sm xl:text-base leading-none tracking-[0.04em] text-[#111111] whitespace-nowrap"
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
        </div>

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

        {/* Vertical Spider-Man fan web: stem flush on turntable's bottom edge -> fan tips grip Spotify player's top edge */}
        <AnimatePresence>
          {spotifyThwipId !== null && (
            <motion.div
              key={spotifyThwipId}
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2, ease: "easeOut" } }}
              style={{
                top: "calc(16px + min(48vw, 780px, 68dvh * 4 / 3) * 0.75 - 2px)",
              }}
              className="pointer-events-none hidden lg:flex justify-center items-start fixed lg:absolute right-5 xl:right-7 bottom-[150px] lg:bottom-[170px] z-30 w-[calc(min(48vw,780px,68dvh*4/3)*0.66+60px)] xl:w-[calc(min(48vw,780px,68dvh*4/3)*0.66+84px)] overflow-visible select-none"
            >
              <SpiderWebFan direction="down" className="w-[210px] h-full min-h-[90px]" />

              {/* Compact Spider-Verse "THWIP!" burst right at the top edge of the Spotify player */}
              <motion.div
                initial={{ opacity: 0, scale: 0.35, rotate: 12, y: -10 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  scale: [0.35, 1.12, 1, 0.85],
                  rotate: 5,
                  y: 0,
                }}
                transition={{ duration: 0.66, times: [0, 0.22, 0.68, 1], ease: [0.22, 1, 0.36, 1] }}
                style={{ left: "50%", bottom: "-4px" }}
                className="absolute -translate-x-1/2 translate-y-1/2"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 translate-x-[4px] translate-y-[4px] bg-[#E4062F] border-2 border-[#111111]"
                />
                <div
                  className="relative px-3 py-1 border-[2.5px] border-[#111111] shadow-[3px_3px_0_#111111] font-sans font-black italic uppercase text-sm xl:text-base leading-none tracking-[0.04em] text-[#111111] whitespace-nowrap"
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

        {/* Reverse exit web THWIP!: stem flush on viewport bottom -> fan tips grip Spotify player's bottom edge */}
        <AnimatePresence>
          {exitSpotifyThwipId !== null && (
            <motion.div
              key={exitSpotifyThwipId}
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2, ease: "easeOut" } }}
              className="pointer-events-none hidden lg:flex justify-center items-end fixed lg:absolute right-5 xl:right-7 bottom-0 h-[108px] lg:h-[124px] z-30 w-[calc(min(48vw,780px,68dvh*4/3)*0.66+60px)] xl:w-[calc(min(48vw,780px,68dvh*4/3)*0.66+84px)] overflow-visible select-none"
            >
              <SpiderWebFan direction="up" className="w-[210px] h-full" />

              {/* Compact Spider-Verse "THWIP!" burst right at the bottom edge of the Spotify player */}
              <motion.div
                initial={{ opacity: 0, scale: 0.35, rotate: -12, y: 10 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  scale: [0.35, 1.12, 1, 0.85],
                  rotate: -5,
                  y: 0,
                }}
                transition={{ duration: 0.66, times: [0, 0.22, 0.68, 1], ease: [0.22, 1, 0.36, 1] }}
                style={{ left: "50%", top: "-2px" }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 translate-x-[4px] translate-y-[4px] bg-[#E4062F] border-2 border-[#111111]"
                />
                <div
                  className="relative px-3 py-1 border-[2.5px] border-[#111111] shadow-[3px_3px_0_#111111] font-sans font-black italic uppercase text-sm xl:text-base leading-none tracking-[0.04em] text-[#111111] whitespace-nowrap"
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

        {/* Spotify-style Now Playing bar — yanked smoothly up from below by the turntable web */}
        <AnimatePresence>
          {isSpotifyVisible && activeRecord && (
            <motion.div
              key="now-playing-bar"
              initial={{ opacity: 0, y: 145, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{
                opacity: 0,
                y: 165,
                scale: 0.94,
                transition: { duration: 0.34, delay: 0.12, ease: [0.4, 0, 1, 1] },
              }}
              transition={{
                y: { type: "spring", stiffness: 210, damping: 21, mass: 0.9, delay: 0.14 },
                scale: { type: "spring", stiffness: 230, damping: 22, delay: 0.14 },
                opacity: { duration: 0.24, delay: 0.12, ease: [0.16, 1, 0.3, 1] },
              }}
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

        {/* MOBILE & PORTRAIT TABLET (< lg) BOTTOM-MOST STAGE: Turntable on Home, Docked Spotify Player when Window is Open */}
        <div className="flex lg:hidden shrink-0 w-full flex-col items-center justify-end z-20 pt-1">
          {isShowcaseOpen && activeRecord ? (
            <motion.div
              key="mobile-now-playing"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="w-full pt-1.5"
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
          ) : (
            <div className="w-full flex flex-col items-center gap-2">
              {/* Compact instruction line directly above bottom turntable */}
              <div className="flex items-center justify-center gap-1.5 text-[var(--ink)]">
                <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                <p className="font-sans font-semibold text-[11.5px] sm:text-[13px] tracking-tight text-center">
                  drag a vinyl onto the turntable
                  <span className="font-normal text-[var(--muted)]"> — or tap a sleeve</span>
                </p>
              </div>

              {/* Bottom-most full interactive Turntable */}
              <div
                ref={mobileTurntableBoxRef}
                className="w-[min(88vw,430px,calc(33dvh*4/3))] flex items-center justify-center"
              >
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

              {/* Compact Mobile/Tablet Footer */}
              <footer className="w-full flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 pt-0.5 text-[11px] sm:text-[12.5px] text-[var(--muted)]">
                <span className="font-mono tracking-tight">© 2026</span>
                <span aria-hidden="true" className="opacity-35">·</span>
                <a
                  href="mailto:lovelsiron.designs@gmail.com"
                  className="font-sans font-medium text-[var(--ink)]/85 hover:text-accent transition-colors"
                >
                  lovelsiron.designs@gmail.com
                </a>
                <span aria-hidden="true" className="opacity-35">·</span>
                <div className="inline-flex items-center gap-2.5">
                  <a
                    href="https://www.linkedin.com/in/lovellsiron/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="text-[var(--ink)]/80 hover:text-accent transition-colors"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  </a>
                  <a
                    href="https://www.behance.net/lovel_designs"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Behance"
                    className="text-[var(--ink)]/80 hover:text-accent transition-colors"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                      <path d="M22 7h-7v-2h7v2zm1.726 10c-.442 1.297-2.029 3-5.101 3-3.074 0-5.564-1.729-5.564-5.675 0-3.91 2.325-5.92 5.466-5.92 3.082 0 4.964 1.782 5.375 4.426.078.506.109 1.188.095 2.14H15.97c.13 3.211 3.483 3.312 4.588 2.029h3.168zm-7.686-4h4.965c-.105-1.547-1.136-2.219-2.477-2.219-1.466 0-2.277.768-2.488 2.219zm-9.574 6.988H0V5.021h6.953c5.476.081 5.58 5.444 2.72 6.906 3.461 1.26 3.577 8.061-3.207 8.061zM3 11h3.584c2.508 0 2.906-3-.312-3H3v3zm3.391 3H3v3.016h3.341c3.055 0 2.868-3.016.05-3.016z" />
                    </svg>
                  </a>
                </div>
              </footer>
            </div>
          )}
        </div>

        {/* Lower-right footer anchored below the turntable on desktop */}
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

      {/* Interactive 3D enlarged album cover modal (no title/artist footer) */}
      <Cover3DModal
        record={activeRecord}
        isOpen={isCoverModalOpen}
        onClose={() => setIsCoverModalOpen(false)}
      />
    </main>
  );
}
