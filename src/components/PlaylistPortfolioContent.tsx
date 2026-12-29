"use client";

import { RefObject, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpDown,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Maximize2,
  Play,
  Search,
  Shuffle,
  X,
} from "lucide-react";
import { TrackItem, VinylRecord } from "@/data/records";

interface PlaylistPortfolioContentProps {
  record: VinylRecord;
  isDark: boolean;
  selectedTrackIdx?: number;
  onSelectTrack?: (idx: number) => void;
  onOpenCover?: () => void;
  scrollContainerRef: RefObject<HTMLDivElement | null>;
}

type SortMode = "newest" | "oldest" | "title";
type ViewMode = "list" | "collage";

const SORT_LABELS: Record<SortMode, string> = {
  newest: "Newest",
  oldest: "Oldest",
  title: "A–Z",
};

const MONTH_INDEX: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

function parseDateWeight(item: TrackItem): number {
  const parts = item.dateCreated.trim().split(/\s+/);
  const month = MONTH_INDEX[parts[0]?.slice(0, 3).toLowerCase() ?? ""] ?? 0;
  const year = Number(parts[1] ?? item.year) || 0;
  return year * 100 + month;
}

export default function PlaylistPortfolioContent({
  record,
  isDark,
  selectedTrackIdx = 0,
  onSelectTrack,
  onOpenCover,
  scrollContainerRef,
}: PlaylistPortfolioContentProps) {
  const tracks = useMemo(() => record.tracks ?? [], [record.tracks]);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [hoveredCollageKey, setHoveredCollageKey] = useState<string | null>(
    null
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(tracks.map((t) => t.category)));
    return ["All", ...unique];
  }, [tracks]);

  const filteredTracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const withIndices = tracks.map((track, originalIdx) => ({
      track,
      originalIdx,
    }));

    const filtered = withIndices.filter(({ track }) => {
      const matchesCat =
        activeCategory === "All" || track.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        track.title.toLowerCase().includes(q) ||
        track.subtitle.toLowerCase().includes(q) ||
        track.category.toLowerCase().includes(q) ||
        track.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });

    filtered.sort((a, b) => {
      if (sortMode === "title") {
        return a.track.title.localeCompare(b.track.title);
      }
      const diff = parseDateWeight(b.track) - parseDateWeight(a.track);
      return sortMode === "newest" ? diff : -diff;
    });

    return filtered;
  }, [tracks, activeCategory, query, sortMode]);

  const colors = isDark
    ? {
        ink: "#f4f4f4",
        muted: "rgba(244, 244, 244, 0.68)",
        subtle: "rgba(244, 244, 244, 0.45)",
        hairline: "rgba(244, 244, 244, 0.12)",
        rowHover: "rgba(255, 255, 255, 0.07)",
        rowActive: "rgba(228, 6, 47, 0.14)",
        pillBg: "rgba(255, 255, 255, 0.08)",
        pillBorder: "rgba(255, 255, 255, 0.14)",
        chipBg: "rgba(255, 255, 255, 0.1)",
        chipBorder: "rgba(255, 255, 255, 0.16)",
        chipText: "#f4f4f4",
        thumbBg: "#141414",
        thumbBorder: "rgba(255, 255, 255, 0.14)",
        headerGrad:
          "linear-gradient(180deg, rgba(228, 6, 47, 0.28) 0%, rgba(228, 6, 47, 0.06) 65%, transparent 100%)",
        drawerBg: "rgba(255, 255, 255, 0.035)",
      }
    : {
        ink: "#161616",
        muted: "rgba(22, 22, 22, 0.72)",
        subtle: "rgba(22, 22, 22, 0.5)",
        hairline: "rgba(22, 22, 22, 0.12)",
        rowHover: "rgba(22, 22, 22, 0.045)",
        rowActive: "rgba(228, 6, 47, 0.09)",
        pillBg: "rgba(22, 22, 22, 0.055)",
        pillBorder: "rgba(22, 22, 22, 0.14)",
        chipBg: "rgba(22, 22, 22, 0.065)",
        chipBorder: "rgba(22, 22, 22, 0.15)",
        chipText: "#161616",
        thumbBg: "#f2f1ed",
        thumbBorder: "rgba(22, 22, 22, 0.15)",
        headerGrad:
          "linear-gradient(180deg, rgba(228, 6, 47, 0.14) 0%, rgba(228, 6, 47, 0.03) 65%, transparent 100%)",
        drawerBg: "rgba(22, 22, 22, 0.03)",
      };

  const revealViewport = {
    root: scrollContainerRef,
    once: true,
    amount: 0.08 as const,
  };

  const cycleSort = () => {
    setSortMode((prev) =>
      prev === "newest" ? "oldest" : prev === "oldest" ? "title" : "newest"
    );
  };

  const handlePlayPrimary = () => {
    if (filteredTracks.length === 0) return;
    const first = filteredTracks[0];
    onSelectTrack?.(first.originalIdx);
    setExpandedKey(first.track.number);
  };

  const handleShufflePick = () => {
    if (filteredTracks.length === 0) return;
    const pool =
      filteredTracks.length > 1
        ? filteredTracks.filter((item) => item.originalIdx !== selectedTrackIdx)
        : filteredTracks;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    onSelectTrack?.(picked.originalIdx);
    setExpandedKey(picked.track.number);
  };

  const handleRowClick = (track: TrackItem, originalIdx: number) => {
    onSelectTrack?.(originalIdx);
    setExpandedKey((prev) => (prev === track.number ? null : track.number));
  };

  return (
    <div className="flex flex-col pb-6">
      {/* SECTION 1: Spotify Playlist Hero Header */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        style={{ backgroundImage: colors.headerGrad }}
        className="-mx-4 sm:-mx-6 xl:-mx-8 -mt-4 sm:-mt-6 xl:-mt-8 px-4 sm:px-6 xl:px-8 pt-4 @md:pt-6 pb-4 @md:pb-5 flex flex-row items-end gap-3.5 @md:gap-6"
      >
        {/* Clickable Album Record Cover -> Opens 3D Sleeve Lightbox */}
        <button
          type="button"
          onClick={() => onOpenCover?.()}
          aria-label={`View ${record.title} album cover in 3D`}
          style={{
            boxShadow: isDark
              ? "0 14px 30px rgba(0, 0, 0, 0.58)"
              : "0 12px 24px rgba(22, 22, 22, 0.22)",
          }}
          className="group relative shrink-0 h-20 w-20 @sm:h-24 @sm:w-24 @md:h-32 @md:w-32 @3xl:h-[138px] @3xl:w-[138px] rounded-md overflow-hidden border border-white/15 bg-[#121212] cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E4062F]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={record.cover}
            alt={record.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center"
          >
            <Maximize2
              size={20}
              strokeWidth={2.4}
              className="text-white opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all drop-shadow"
            />
          </span>
        </button>

        {/* Playlist Title, Subheading & Creator Credit */}
        <div className="min-w-0 flex-1 flex flex-col justify-end">
          <span
            style={{ color: colors.ink }}
            className="font-sans text-[10.5px] font-bold uppercase tracking-[0.14em] opacity-75"
          >
            Portfolio Playlist
          </span>

          <h3
            style={{ color: colors.ink }}
            className="mt-1 @md:mt-1.5 font-sans font-extrabold text-xl @sm:text-2xl @md:text-3xl @3xl:text-[38px] leading-[1.06] tracking-tight"
          >
            {record.title}
          </h3>

          <p
            style={{ color: colors.muted }}
            className="mt-1.5 @md:mt-2 font-sans text-xs @md:text-[14.5px] leading-snug max-w-[540px] line-clamp-2"
          >
            {record.tagline}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px] font-sans">
            <div className="h-5 w-5 rounded-full overflow-hidden border border-[#E4062F]/70 bg-[#161616] shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/about-portrait.jpg"
                alt="lovel"
                className="h-full w-full object-cover scale-[1.15]"
              />
            </div>
            <span style={{ color: colors.ink }} className="font-extrabold">
              - lovel
            </span>
            <span style={{ color: colors.subtle }}>•</span>
            <span style={{ color: colors.muted }} className="font-medium">
              {tracks.length} {tracks.length === 1 ? "project" : "projects"}
            </span>
            <span style={{ color: colors.subtle }}>•</span>
            <span
              style={{ color: colors.muted }}
              className="font-mono text-[10.5px] uppercase tracking-[0.08em]"
            >
              {record.catalog}
            </span>
          </div>
        </div>
      </motion.section>

      {/* ACTION BAR & PROJECT TYPE FILTER PILLS (Compact Spotify Playlist Controls) */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className="mt-2.5 mb-4 flex flex-col gap-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Play + Shuffle buttons */}
          <div className="flex items-center gap-2.5">
            <motion.button
              type="button"
              onClick={handlePlayPrimary}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.96 }}
              aria-label="Highlight first project"
              className="h-9 w-9 rounded-full bg-[#E4062F] hover:bg-[#c90529] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(228,6,47,0.35)] transition-colors cursor-pointer"
            >
              <Play size={16} fill="currentColor" className="translate-x-[1px]" />
            </motion.button>

            <button
              type="button"
              onClick={handleShufflePick}
              title="Highlight random project"
              aria-label="Highlight random project"
              style={{ color: colors.muted }}
              className="h-8 w-8 rounded-full hover:text-[#E4062F] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Shuffle size={16} strokeWidth={2.1} />
            </button>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-1.5 @md:gap-2">
            {searchOpen ? (
              <div
                style={{
                  backgroundColor: colors.pillBg,
                  borderColor: colors.pillBorder,
                }}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border"
              >
                <Search size={13} style={{ color: colors.muted }} />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter projects or skills..."
                  autoFocus
                  style={{ color: colors.ink }}
                  className="w-36 @md:w-44 bg-transparent font-sans text-xs focus:outline-none placeholder:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSearchOpen(false);
                  }}
                  aria-label="Clear search"
                  style={{ color: colors.muted }}
                  className="hover:text-[#E4062F] cursor-pointer"
                >
                  <X size={13} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search projects"
                style={{ color: colors.muted }}
                className="h-8 w-8 rounded-full hover:text-[#E4062F] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Search size={16} strokeWidth={2.1} />
              </button>
            )}

            <button
              type="button"
              onClick={cycleSort}
              style={{
                backgroundColor: colors.pillBg,
                borderColor: colors.pillBorder,
                color: colors.ink,
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-sans text-xs font-semibold hover:border-[#E4062F] transition-colors cursor-pointer"
            >
              <ArrowUpDown size={12} strokeWidth={2.2} />
              <span>Sort: {SORT_LABELS[sortMode]}</span>
            </button>

            {/* View Switcher: List (default) | Collage */}
            <div
              role="group"
              aria-label="Switch project view"
              style={{
                backgroundColor: colors.pillBg,
                borderColor: colors.pillBorder,
              }}
              className="inline-flex items-center p-0.5 rounded-full border"
            >
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-pressed={viewMode === "list"}
                style={
                  viewMode === "list"
                    ? { backgroundColor: "#E4062F", color: "#ffffff" }
                    : { color: colors.muted }
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-sans text-[11px] font-bold transition-colors cursor-pointer"
              >
                <List size={12} strokeWidth={2.4} />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("collage")}
                aria-pressed={viewMode === "collage"}
                style={
                  viewMode === "collage"
                    ? { backgroundColor: "#E4062F", color: "#ffffff" }
                    : { color: colors.muted }
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-sans text-[11px] font-bold transition-colors cursor-pointer"
              >
                <LayoutGrid size={12} strokeWidth={2.4} />
                <span>Collage</span>
              </button>
            </div>
          </div>
        </div>

        {/* Project-Type Filter Pills (UI/UX, Web Dev, Web Design, Branding, Posters...) */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                style={
                  isActive
                    ? {
                        backgroundColor: "#E4062F",
                        borderColor: "#E4062F",
                        color: "#ffffff",
                      }
                    : {
                        backgroundColor: colors.pillBg,
                        borderColor: colors.pillBorder,
                        color: colors.ink,
                      }
                }
                className="px-3.5 py-1.5 rounded-full border font-sans text-xs font-bold tracking-tight transition-all hover:border-[#E4062F] cursor-pointer"
              >
                {cat}
              </button>
            );
          })}
        </div>
      </motion.section>

      {/* SECTION 2: List View (Square Covers) OR Collage View (Square Grid with Spider-Verse Hover Tag) */}
      <section className="flex flex-col">
        {filteredTracks.length === 0 ? (
          <div
            style={{
              borderColor: colors.hairline,
              color: colors.muted,
            }}
            className="py-12 text-center border border-dashed rounded-lg font-sans text-sm"
          >
            No projects match &ldquo;{query}&rdquo; in {activeCategory}.
          </div>
        ) : viewMode === "list" ? (
          <>
            {/* Table Column Headers */}
            <div
              style={{
                borderColor: colors.hairline,
                color: colors.subtle,
              }}
              className="grid grid-cols-[26px_minmax(0,1fr)] @xl:grid-cols-[28px_minmax(0,1.9fr)_100px_minmax(145px,1.15fr)] @2xl:grid-cols-[30px_minmax(0,2fr)_98px_90px_minmax(155px,1.2fr)] items-center gap-3 px-3 pb-2 border-b font-mono text-[10.5px] font-bold uppercase tracking-[0.14em]"
            >
              <div className="text-center">#</div>
              <div>Project</div>
              <div className="hidden @xl:block">Type</div>
              <div className="hidden @2xl:flex items-center gap-1.5">
                <Calendar size={12} strokeWidth={2.2} />
                <span>Date</span>
              </div>
              <div className="hidden @xl:block">Skills</div>
            </div>

            {/* Compact Square-Image Project Rows */}
            <div className="flex flex-col pt-2 gap-1.5">
              {filteredTracks.map(({ track, originalIdx }, displayIdx) => {
                const isSelected = originalIdx === selectedTrackIdx;
                const isExpanded = expandedKey === track.number;

                return (
                  <motion.div
                    key={`${record.id}-list-${track.number}`}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={revealViewport}
                    transition={{
                      duration: 0.32,
                      delay: Math.min(displayIdx * 0.04, 0.22),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{
                      backgroundColor: isSelected
                        ? colors.rowActive
                        : "transparent",
                      borderColor: isSelected
                        ? "rgba(228, 6, 47, 0.38)"
                        : "transparent",
                    }}
                    className="rounded-lg border transition-colors overflow-hidden"
                  >
                    {/* Track Row */}
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => handleRowClick(track, originalIdx)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleRowClick(track, originalIdx);
                        }
                      }}
                      style={{
                        ["--row-hover" as string]: colors.rowHover,
                      }}
                      className="group grid grid-cols-[26px_minmax(0,1fr)] @xl:grid-cols-[28px_minmax(0,1.9fr)_100px_minmax(145px,1.15fr)] @2xl:grid-cols-[30px_minmax(0,2fr)_98px_90px_minmax(155px,1.2fr)] items-center gap-3 px-3 py-2.5 @md:py-3 hover:bg-[var(--row-hover)] transition-colors cursor-pointer"
                    >
                      {/* # / Active Indicator */}
                      <div className="flex items-center justify-center">
                        {isSelected ? (
                          <div
                            aria-label="Selected project"
                            className="flex items-end gap-[2.5px] h-4"
                          >
                            <motion.span
                              animate={{ height: ["35%", "100%", "55%"] }}
                              transition={{
                                duration: 0.75,
                                repeat: Infinity,
                                ease: "easeInOut",
                              }}
                              className="w-[3px] bg-[#E4062F] rounded-full"
                            />
                            <motion.span
                              animate={{ height: ["95%", "40%", "85%"] }}
                              transition={{
                                duration: 0.65,
                                repeat: Infinity,
                                ease: "easeInOut",
                              }}
                              className="w-[3px] bg-[#E4062F] rounded-full"
                            />
                            <motion.span
                              animate={{ height: ["50%", "90%", "30%"] }}
                              transition={{
                                duration: 0.85,
                                repeat: Infinity,
                                ease: "easeInOut",
                              }}
                              className="w-[3px] bg-[#E4062F] rounded-full"
                            />
                          </div>
                        ) : (
                          <>
                            <span
                              style={{ color: colors.subtle }}
                              className="font-mono text-xs @md:text-sm font-bold group-hover:hidden"
                            >
                              {displayIdx + 1}
                            </span>
                            <Play
                              size={14}
                              fill="#E4062F"
                              className="hidden group-hover:block text-[#E4062F]"
                            />
                          </>
                        )}
                      </div>

                      {/* Square Project Cover + Project Name & Subtitle */}
                      <div className="flex items-center gap-3.5 min-w-0">
                        {/* Square 1:1 Project Cover Thumbnail */}
                        <div
                          style={{
                            backgroundColor: colors.thumbBg,
                            borderColor: isSelected
                              ? "#E4062F"
                              : colors.thumbBorder,
                          }}
                          className="relative shrink-0 h-16 w-16 @md:h-[76px] @md:w-[76px] @3xl:h-[84px] @3xl:w-[84px] rounded-md border overflow-hidden flex flex-col items-center justify-center"
                        >
                          {track.cover ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={track.cover}
                              alt={track.title}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <>
                              <div
                                aria-hidden="true"
                                style={{
                                  backgroundImage:
                                    "radial-gradient(rgba(228,6,47,0.28) 1px, transparent 1px)",
                                  backgroundSize: "8px 8px",
                                }}
                                className="absolute inset-0 opacity-60"
                              />
                              <ImageIcon
                                size={18}
                                strokeWidth={1.8}
                                style={{ color: colors.subtle }}
                                className="relative z-10"
                              />
                              <span
                                style={{ color: colors.subtle }}
                                className="relative z-10 mt-1 font-mono text-[8.5px] font-bold uppercase tracking-[0.12em]"
                              >
                                {track.number}
                              </span>
                            </>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <h4
                              style={{
                                color: isSelected ? "#E4062F" : colors.ink,
                              }}
                              className="font-sans font-extrabold text-[15px] @md:text-[16px] leading-snug truncate"
                            >
                              {track.title}
                            </h4>
                            <ChevronDown
                              size={14}
                              style={{ color: colors.subtle }}
                              className={`shrink-0 transition-transform duration-200 ${
                                isExpanded ? "rotate-180 text-[#E4062F]" : ""
                              }`}
                            />
                          </div>

                          <p
                            style={{ color: colors.muted }}
                            className="mt-0.5 font-sans text-xs @md:text-[13px] truncate"
                          >
                            {track.subtitle}
                          </p>

                          {/* Date fallback on md screens before lg column appears */}
                          <span
                            style={{ color: colors.subtle }}
                            className="hidden @xl:inline-block @2xl:hidden mt-1 font-mono text-[10.5px] font-semibold"
                          >
                            {track.dateCreated}
                          </span>

                          {/* Compact meta on small screens where middle columns collapse */}
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 @xl:hidden">
                            <span className="px-2 py-0.5 rounded bg-[#E4062F]/15 text-[#E4062F] font-mono text-[10px] font-bold uppercase tracking-wider">
                              {track.category}
                            </span>
                            <span
                              style={{ color: colors.subtle }}
                              className="font-mono text-[10px] font-semibold"
                            >
                              · {track.dateCreated}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Type / Category Column */}
                      <div className="hidden @xl:flex items-center">
                        <span
                          style={{
                            backgroundColor: isSelected
                              ? "#E4062F"
                              : colors.pillBg,
                            borderColor: isSelected
                              ? "#E4062F"
                              : colors.pillBorder,
                            color: isSelected ? "#ffffff" : colors.ink,
                          }}
                          className="px-2.5 py-1 rounded-full border font-sans text-[11px] font-bold tracking-tight whitespace-nowrap"
                        >
                          {track.category}
                        </span>
                      </div>

                      {/* Date Created Column */}
                      <div
                        style={{ color: colors.muted }}
                        className="hidden @2xl:block font-mono text-xs font-semibold tracking-tight whitespace-nowrap"
                      >
                        {track.dateCreated}
                      </div>

                      {/* Skills Badges Column */}
                      <div className="hidden @xl:flex flex-wrap gap-1.5">
                        {track.tags.slice(0, 3).map((skill) => (
                          <span
                            key={skill}
                            style={{
                              backgroundColor: colors.chipBg,
                              borderColor: colors.chipBorder,
                              color: colors.chipText,
                            }}
                            className="px-2 py-1 rounded border font-sans text-[11px] font-bold leading-none whitespace-nowrap"
                          >
                            {skill}
                          </span>
                        ))}
                        {track.tags.length > 3 && (
                          <span
                            style={{ color: colors.subtle }}
                            className="px-1.5 py-1 font-mono text-[10px] font-bold leading-none"
                          >
                            +{track.tags.length - 3}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Smooth Expandable Project Detail Drawer */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          key={`drawer-${track.number}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: 0.25,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div
                            style={{
                              backgroundColor: colors.drawerBg,
                              borderColor: colors.hairline,
                            }}
                            className="px-4 @md:px-6 py-4 border-t flex flex-col @md:flex-row @md:items-center justify-between gap-4"
                          >
                            <div className="flex flex-col gap-2.5 max-w-[540px]">
                              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em]">
                                <span className="text-[#E4062F]">
                                  {track.category}
                                </span>
                                <span style={{ color: colors.subtle }}>•</span>
                                <span style={{ color: colors.muted }}>
                                  Created {track.dateCreated}
                                </span>
                              </div>

                              <p
                                style={{ color: colors.muted }}
                                className="font-sans text-[13.5px] leading-relaxed"
                              >
                                {track.description}
                              </p>

                              {/* Full Skills Badges List */}
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {track.tags.map((skill) => (
                                  <span
                                    key={skill}
                                    style={{
                                      backgroundColor: colors.chipBg,
                                      borderColor: colors.chipBorder,
                                      color: colors.chipText,
                                    }}
                                    className="px-2.5 py-1 rounded border font-sans text-[11.5px] font-bold leading-none"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {track.link && (
                              <a
                                href={track.link}
                                target={
                                  track.link.startsWith("http")
                                    ? "_blank"
                                    : undefined
                                }
                                rel={
                                  track.link.startsWith("http")
                                    ? "noopener noreferrer"
                                    : undefined
                                }
                                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E4062F] hover:bg-[#c90529] text-white font-sans text-xs font-bold uppercase tracking-[0.06em] transition-colors self-start @md:self-center"
                              >
                                <span>View Project</span>
                                <ArrowUpRight size={14} strokeWidth={2.4} />
                              </a>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </>
        ) : (
          /* COLLAGE VIEW: Square Image Grid with Spider-Verse THWIP/DROP Comic Name Pop on Hover */
          <div className="flex flex-col gap-4 pt-1">
            <div className="grid grid-cols-2 @md:grid-cols-3 gap-4 @md:gap-5">
              {filteredTracks.map(({ track, originalIdx }, displayIdx) => {
                const isSelected = originalIdx === selectedTrackIdx;
                const isHovered = hoveredCollageKey === track.number;
                const comicTilt = displayIdx % 2 === 0 ? -3.5 : 3;

                return (
                  <motion.button
                    key={`${record.id}-collage-${track.number}`}
                    type="button"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: 0.34,
                      delay: Math.min(displayIdx * 0.04, 0.2),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    onMouseEnter={() => setHoveredCollageKey(track.number)}
                    onMouseLeave={() =>
                      setHoveredCollageKey((prev) =>
                        prev === track.number ? null : prev
                      )
                    }
                    onFocus={() => setHoveredCollageKey(track.number)}
                    onBlur={() =>
                      setHoveredCollageKey((prev) =>
                        prev === track.number ? null : prev
                      )
                    }
                    onClick={() => handleRowClick(track, originalIdx)}
                    style={{
                      backgroundColor: colors.thumbBg,
                      borderColor: isSelected ? "#E4062F" : colors.thumbBorder,
                    }}
                    className="group relative aspect-square w-full rounded-lg border-2 overflow-visible text-left cursor-pointer focus:outline-none"
                  >
                    {/* Clipped inner square artwork */}
                    <div className="relative h-full w-full rounded-[6px] overflow-hidden flex flex-col items-center justify-center">
                      {track.cover ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={track.cover}
                          alt={track.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <>
                          <div
                            aria-hidden="true"
                            style={{
                              backgroundImage:
                                "radial-gradient(rgba(228,6,47,0.28) 1.2px, transparent 1.2px)",
                              backgroundSize: "10px 10px",
                            }}
                            className="absolute inset-0 opacity-65"
                          />
                          <ImageIcon
                            size={28}
                            strokeWidth={1.6}
                            style={{ color: colors.subtle }}
                            className="relative z-10"
                          />
                          <span
                            style={{ color: colors.subtle }}
                            className="relative z-10 mt-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em]"
                          >
                            Cover {track.number}
                          </span>
                        </>
                      )}

                      {/* Subtle dark contrast wash on hover so the Spider-Verse burst pops cleanly */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-200"
                      />

                      {/* Subtle corner number tag */}
                      <span className="pointer-events-none absolute top-2 left-2 px-1.5 py-0.5 rounded bg-black/65 text-white font-mono text-[9.5px] font-bold tracking-[0.12em]">
                        {track.number}
                      </span>

                      {/* Subtle touch-friendly caption bar on small screens when not hovering */}
                      {!isHovered && (
                        <div className="pointer-events-none @md:hidden absolute inset-x-0 bottom-0 px-2 py-1.5 bg-gradient-to-t from-black/85 via-black/55 to-transparent">
                          <span className="block font-sans text-[11px] font-bold text-white truncate">
                            {track.title}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Spider-Verse THWIP! / DROP! Style Comic Name Burst on Hover */}
                    <AnimatePresence>
                      {isHovered && (
                        <motion.div
                          key={`burst-${track.number}`}
                          initial={{
                            opacity: 0,
                            scale: 0.42,
                            rotate: comicTilt * 2.2,
                            y: 10,
                          }}
                          animate={{
                            opacity: 1,
                            scale: 1,
                            rotate: comicTilt,
                            y: 0,
                          }}
                          exit={{
                            opacity: 0,
                            scale: 0.65,
                            y: 6,
                            transition: { duration: 0.14, ease: "easeIn" },
                          }}
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 20,
                          }}
                          className="pointer-events-none absolute inset-x-2 bottom-3 z-30 flex flex-col items-center"
                        >
                          <div className="relative max-w-full">
                            {/* Offset brand-red comic shadow plate */}
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 translate-x-[4px] translate-y-[4px] bg-[#E4062F] border-2 border-[#111111]"
                            />
                            {/* Spider-Verse Halftone Yellow Comic Plate */}
                            <div
                              style={{
                                backgroundColor: "#FDE018",
                                backgroundImage:
                                  "radial-gradient(rgba(218, 128, 0, 0.36) 1.1px, transparent 1.1px)",
                                backgroundSize: "5px 5px",
                              }}
                              className="relative px-3 py-1.5 border-[2.5px] border-[#111111] shadow-[3px_3px_0_#111111] text-center"
                            >
                              <span className="block font-sans font-black italic uppercase text-[12px] @md:text-[13px] leading-tight tracking-[0.03em] text-[#111111]">
                                {track.title}
                              </span>
                              <span className="block mt-0.5 font-mono font-bold uppercase text-[9px] tracking-[0.12em] text-[#E4062F]">
                                {track.category} · {track.dateCreated}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.button>
                );
              })}
            </div>

            {/* Compact Selected Project Info Bar underneath Collage when a square tile is clicked */}
            <AnimatePresence mode="wait">
              {(() => {
                const activeItem = filteredTracks.find(
                  (item) => item.track.number === expandedKey
                );
                if (!activeItem) return null;
                const { track } = activeItem;
                return (
                  <motion.div
                    key={`collage-detail-${track.number}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      backgroundColor: colors.drawerBg,
                      borderColor: colors.hairline,
                    }}
                    className="p-4 @md:p-5 rounded-lg border flex flex-col @md:flex-row @md:items-center justify-between gap-4"
                  >
                    <div className="flex flex-col gap-2 max-w-[540px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4
                          style={{ color: colors.ink }}
                          className="font-sans font-extrabold text-base leading-tight"
                        >
                          {track.title}
                        </h4>
                        <span className="px-2 py-0.5 rounded-full bg-[#E4062F] text-white font-sans text-[10.5px] font-bold">
                          {track.category}
                        </span>
                        <span
                          style={{ color: colors.subtle }}
                          className="font-mono text-[10.5px] font-semibold"
                        >
                          {track.dateCreated}
                        </span>
                      </div>

                      <p
                        style={{ color: colors.muted }}
                        className="font-sans text-[13.5px] leading-relaxed"
                      >
                        {track.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {track.tags.map((skill) => (
                          <span
                            key={skill}
                            style={{
                              backgroundColor: colors.chipBg,
                              borderColor: colors.chipBorder,
                              color: colors.chipText,
                            }}
                            className="px-2.5 py-1 rounded border font-sans text-[11px] font-bold leading-none"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {track.link && (
                      <a
                        href={track.link}
                        target={
                          track.link.startsWith("http") ? "_blank" : undefined
                        }
                        rel={
                          track.link.startsWith("http")
                            ? "noopener noreferrer"
                            : undefined
                        }
                        className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E4062F] hover:bg-[#c90529] text-white font-sans text-xs font-bold uppercase tracking-[0.06em] transition-colors self-start @md:self-center"
                      >
                        <span>View Project</span>
                        <ArrowUpRight size={14} strokeWidth={2.4} />
                      </a>
                    )}
                  </motion.div>
                );
              })()}
            </AnimatePresence>
          </div>
        )}
      </section>
    </div>
  );
}
