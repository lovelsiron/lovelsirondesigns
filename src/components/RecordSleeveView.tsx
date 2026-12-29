"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { VinylRecord } from "@/data/records";

const emptySubscribe = () => () => {};

interface RecordSleeveViewProps {
  record: VinylRecord;
  selectedTrackIdx?: number;
  onSelectTrack?: (idx: number) => void;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export default function RecordSleeveView({
  record,
  onClose,
}: RecordSleeveViewProps) {
  const { theme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isDark = mounted ? theme === "dark" : true;

  const panelBg = isDark ? "#1e1e1e" : "#ffffff";
  const barBg = isDark ? "#ffffff" : "#161616";
  const barMuted = isDark ? "rgba(22, 22, 22, 0.62)" : "rgba(242, 242, 242, 0.65)";
  const barBorder = isDark ? "#161616" : "#f2f2f2";

  return (
    <motion.div
      key={record.id}
      style={{
        transformOrigin: "right center",
        backgroundColor: panelBg,
      }}
      initial={{
        opacity: 0,
        x: -140,
        scale: 0.96,
      }}
      animate={{
        opacity: 1,
        x: 0,
        scale: 1,
      }}
      exit={{
        opacity: 0,
        x: -160,
        scale: 0.94,
        transition: { duration: 0.34, delay: 0.12, ease: [0.4, 0, 1, 1] },
      }}
      transition={{
        x: { type: "spring", stiffness: 205, damping: 22, mass: 0.9, delay: 0.14 },
        scale: { type: "spring", stiffness: 230, damping: 24, delay: 0.14 },
        opacity: { duration: 0.24, delay: 0.12, ease: [0.16, 1, 0.3, 1] },
      }}
      className="relative w-full h-full max-h-full flex flex-col border-2 border-[var(--ink)] overflow-hidden"
    >
      {/* Window header bar */}
      <div
        style={{ backgroundColor: barBg }}
        className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-5 py-2.5 border-b-2 border-[var(--ink)]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <h2 className="font-display font-bold text-xs sm:text-sm uppercase tracking-[0.04em] text-accent truncate">
            {record.title}
          </h2>
          <span
            style={{ color: barMuted }}
            className="hidden md:inline font-mono text-[9px] font-semibold tracking-[0.14em] uppercase shrink-0"
          >
            · {record.side} / {record.rpm} RPM
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          style={{
            borderColor: barBorder,
            boxShadow: `3px 3px 0 ${barBorder}`,
          }}
          className="brutal-btn shrink-0 h-7 px-3 bg-accent text-white flex items-center gap-1.5 font-sans text-[11px] font-bold tracking-tight cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft size={12} strokeWidth={2.6} />
          <span>Back to Vinyl Records</span>
        </button>
      </div>

      {/* Solid window interior — ready to design each album 1 by 1 */}
      <div
        style={{ backgroundColor: panelBg }}
        className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-5 sm:p-6"
      />
    </motion.div>
  );
}
