"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  X,
} from "lucide-react";
import {
  ABOUT_INFO,
  CONTACT_INFO,
  VinylRecord,
} from "@/data/records";

interface RecordSleeveViewProps {
  record: VinylRecord;
  selectedTrackIdx: number;
  onSelectTrack: (idx: number) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export default function RecordSleeveView({
  record,
  selectedTrackIdx,
  onSelectTrack,
  onClose,
  onPrev,
  onNext,
}: RecordSleeveViewProps) {
  const [copied, setCopied] = useState(false);

  const tracks = record.tracks ?? [];
  const activeTrack = tracks[selectedTrackIdx] ?? tracks[0];

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored in restricted contexts
    }
  };

  return (
    <motion.div
      key={record.id}
      initial={{ opacity: 0, y: 14, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.985 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full max-w-[980px] max-h-full flex flex-col brutal-box bg-[var(--panel-bg)] overflow-hidden"
    >
      {/* Bold Swiss header bar */}
      <div className="shrink-0 flex items-center justify-between gap-3 px-3.5 sm:px-5 py-2 border-b-2 border-[var(--ink)] bg-[var(--panel-alt)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="px-2 py-0.5 bg-accent text-white border border-[var(--ink)] font-mono text-[9px] font-bold tracking-[0.14em] uppercase shrink-0">
            {record.catalog}
          </span>
          <h2 className="font-display font-bold text-xs sm:text-sm uppercase tracking-[0.04em] truncate">
            {record.title}
          </h2>
          <span className="hidden md:inline font-mono text-[9px] font-semibold tracking-[0.14em] uppercase text-[var(--muted)] shrink-0">
            · {record.side} / {record.rpm} RPM
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onPrev}
            className="brutal-btn h-7 w-7 rounded-full bg-[var(--panel-bg)] flex items-center justify-center cursor-pointer"
            aria-label="Previous record"
          >
            <ArrowLeft size={13} strokeWidth={2.4} />
          </button>
          <button
            type="button"
            onClick={onNext}
            className="brutal-btn h-7 w-7 rounded-full bg-[var(--panel-bg)] flex items-center justify-center cursor-pointer"
            aria-label="Next record"
          >
            <ArrowRight size={13} strokeWidth={2.4} />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="brutal-btn ml-1 h-7 px-2.5 bg-accent text-white flex items-center gap-1 font-mono text-[9px] font-bold tracking-[0.12em] uppercase cursor-pointer"
          >
            <X size={12} strokeWidth={2.6} />
            <span className="hidden sm:inline">Shelf</span>
          </button>
        </div>
      </div>

      {/* Main sleeve interior */}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 h-full">
          {/* Right: Record liner notes */}
          <div className="min-w-0 flex flex-col justify-between">
            {(record.id === "web" || record.id === "graphics") && activeTrack && (
              <div className="flex flex-col gap-3 h-full justify-between">
                {/* Bold track selector grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {tracks.map((track, idx) => {
                    const selected = idx === selectedTrackIdx;
                    return (
                      <button
                        key={track.number}
                        type="button"
                        onClick={() => onSelectTrack(idx)}
                        className={`text-left px-3 py-2 cursor-pointer flex items-start justify-between gap-2 brutal-btn ${
                          selected
                            ? "bg-accent text-white"
                            : "bg-[var(--panel-alt)] text-[var(--ink)] hover:bg-[var(--panel-bg)]"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-mono text-[9px] font-bold tracking-widest ${
                                selected ? "text-white/90" : "text-accent"
                              }`}
                            >
                              {track.number}
                            </span>
                            <span className="font-sans font-bold text-xs uppercase tracking-[0.02em] truncate">
                              {track.title}
                            </span>
                          </div>
                          <p
                            className={`text-[10px] truncate mt-0.5 ${
                              selected ? "text-white/85" : "text-[var(--muted)]"
                            }`}
                          >
                            {track.subtitle}
                          </p>
                        </div>
                        <span
                          className={`font-mono text-[9px] font-bold shrink-0 ${
                            selected ? "text-white/85" : "text-[var(--muted)]"
                          }`}
                        >
                          {track.year}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Active track detail card */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTrack.number}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="border-2 border-[var(--ink)] bg-[var(--panel-alt)] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2 font-mono text-[9px] font-bold tracking-[0.18em] uppercase text-accent">
                        <span>Track {activeTrack.number}</span>
                        <span>·</span>
                        <span>{activeTrack.year}</span>
                      </div>
                      <h3 className="font-display font-bold text-lg sm:text-xl uppercase tracking-tight leading-none">
                        {activeTrack.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-[var(--muted)] max-w-xl">
                        {activeTrack.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {activeTrack.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 border-[1.5px] border-[var(--ink)] bg-[var(--panel-bg)] font-mono text-[9px] font-bold tracking-wider uppercase"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {activeTrack.link && (
                      <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 border-[1.5px] border-[var(--ink)] bg-[var(--panel-bg)] font-mono text-[9px] font-bold tracking-[0.12em] uppercase">
                        Preview Soon
                        <ArrowUpRight size={12} strokeWidth={2.5} className="text-accent" />
                      </span>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            )}

            {record.id === "about" && (
              <div className="flex flex-col justify-between gap-3.5 h-full">
                <div className="space-y-2">
                  <span className="inline-block px-2 py-0.5 bg-accent text-white font-mono text-[9px] font-bold tracking-[0.18em] uppercase border border-[var(--ink)]">
                    Liner Notes · Bio
                  </span>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl leading-[1.02] tracking-tight uppercase">
                    {ABOUT_INFO.heading}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-[var(--muted)] max-w-xl">
                    {ABOUT_INFO.bio}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {ABOUT_INFO.facts.map((fact) => (
                    <div
                      key={fact.label}
                      className="brutal-box-sm bg-[var(--panel-alt)] px-3 py-2"
                    >
                      <div className="font-mono text-[8px] font-bold tracking-[0.16em] uppercase text-[var(--muted)]">
                        {fact.label}
                      </div>
                      <div className="font-sans font-bold text-xs uppercase mt-0.5 truncate">
                        {fact.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {ABOUT_INFO.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 border-[1.5px] border-[var(--ink)] bg-[var(--panel-bg)] font-mono text-[9px] font-bold tracking-[0.1em] uppercase"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {record.id === "contact" && (
              <div className="flex flex-col justify-between gap-3 h-full">
                <div className="space-y-1.5">
                  <span className="inline-block px-2 py-0.5 bg-accent text-white font-mono text-[9px] font-bold tracking-[0.18em] uppercase border border-[var(--ink)]">
                    Direct Line · Booking
                  </span>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl leading-[1.02] tracking-tight uppercase">
                    Let&apos;s jam together.
                  </h3>
                  <p className="text-xs text-[var(--muted)]">
                    {CONTACT_INFO.availability}
                  </p>
                </div>

                {/* Bold copyable email strip */}
                <div className="flex items-center justify-between gap-3 brutal-box-sm bg-[var(--panel-alt)] px-4 py-2.5">
                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="font-sans font-bold text-sm sm:text-lg tracking-tight hover:text-accent transition-colors truncate"
                  >
                    {CONTACT_INFO.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="brutal-btn shrink-0 inline-flex items-center gap-1.5 px-3 py-1 bg-accent text-white font-mono text-[9px] font-bold tracking-[0.12em] uppercase cursor-pointer"
                  >
                    {copied ? <Check size={11} strokeWidth={2.8} /> : <Copy size={11} strokeWidth={2.5} />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>

                {/* Social blocks */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {CONTACT_INFO.socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="brutal-btn group bg-[var(--panel-alt)] px-3 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-sans font-bold text-xs uppercase">
                          {social.label}
                        </div>
                        <div className="font-mono text-[9px] text-[var(--muted)] truncate">
                          {social.handle}
                        </div>
                      </div>
                      <ArrowUpRight
                        size={14}
                        strokeWidth={2.5}
                        className="shrink-0 group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
