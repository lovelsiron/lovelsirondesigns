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

export default function Home() {
  const [activeId, setActiveId] = useState<VinylRecord["id"] | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [rpm, setRpm] = useState<33 | 45>(33);
  const [dragState, setDragState] = useState<DragState | null>(null);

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

  const handleSelectRecord = useCallback((record: VinylRecord) => {
    setActiveId(record.id);
    setRpm(record.rpm);
    setIsPlaying(true);
  }, []);

  const handleEject = useCallback(() => {
    setIsPlaying(false);
    setActiveId(null);
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (!activeId) return;
    setIsPlaying((prev) => !prev);
  }, [activeId]);

  const handleToggleRpm = useCallback(() => {
    setRpm((prev) => (prev === 33 ? 45 : 33));
  }, []);

  const handleStepRecord = useCallback(
    (direction: -1 | 1) => {
      const base = activeIndex >= 0 ? activeIndex : direction === 1 ? -1 : 0;
      const nextIndex =
        (base + direction + VINYL_RECORDS.length) % VINYL_RECORDS.length;
      const nextRecord = VINYL_RECORDS[nextIndex];
      setActiveId(nextRecord.id);
      setRpm(nextRecord.rpm);
      setIsPlaying(true);
    },
    [activeIndex]
  );

  const handleShuffle = useCallback(() => {
    const candidates = VINYL_RECORDS.filter((r) => r.id !== activeId);
    const pick =
      candidates[Math.floor(Math.random() * candidates.length)] ??
      VINYL_RECORDS[0];
    setActiveId(pick.id);
    setRpm(pick.rpm);
    setIsPlaying(true);
  }, [activeId]);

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
      } else if (e.key === " " && activeId && !isInteractive) {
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
      <MinimalHeader
        activeRecord={activeRecord}
        isPlaying={isPlaying}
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
              rpm={rpm}
              isDropTarget={Boolean(dragState?.isOverDeck)}
              onTogglePlay={handleTogglePlay}
              onToggleRpm={handleToggleRpm}
              onNext={() => handleStepRecord(1)}
              onShuffle={handleShuffle}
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
            <p className="font-sans font-semibold text-xs xl:text-sm tracking-tight">
              drag a vinyl record onto the turntable
              <span className="font-normal text-[var(--muted)]"> — or click a sleeve to play</span>
            </p>
          </div>
        </motion.div>

        {/* Lower-right footer anchored below the turntable */}
        <footer className="hidden lg:flex fixed lg:absolute right-6 sm:right-10 lg:right-20 xl:right-28 bottom-5 sm:bottom-6 z-30 items-center justify-end gap-3.5 sm:gap-5 text-sm xl:text-[15px] text-[var(--muted)]">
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
              href="https://www.linkedin.com"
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
              href="https://www.upwork.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Upwork"
              title="Upwork"
              className="text-[var(--ink)]/80 hover:text-accent transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-[18px] h-[18px] xl:w-5 xl:h-5"
                aria-hidden="true"
              >
                <path d="M18.561 13.158c-1.102 0-2.135-.467-3.074-1.227l.228-1.076.008-.042c.207-1.143.849-3.06 2.839-3.06 1.492 0 2.703 1.212 2.703 2.703-.001 1.489-1.212 2.702-2.704 2.702zm0-8.14c-2.539 0-4.51 1.649-5.31 4.366-1.22-1.834-2.148-4.036-2.687-5.892H7.828v7.112c-.002 1.406-1.141 2.546-2.547 2.548-1.405-.002-2.543-1.143-2.545-2.548V3.492H0v7.112c0 2.914 2.37 5.303 5.281 5.303 2.913 0 5.283-2.389 5.283-5.303v-1.19c.529 1.107 1.182 2.229 1.974 3.221l-1.673 7.873h2.797l1.213-5.71c1.063.679 2.285 1.109 3.686 1.109 3 0 5.439-2.452 5.439-5.45 0-3-2.439-5.439-5.439-5.439z" />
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
