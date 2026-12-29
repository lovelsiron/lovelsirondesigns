"use client";

import { RefObject } from "react";
import { motion } from "framer-motion";
import { Download } from "lucide-react";

interface AboutMeContentProps {
  isDark: boolean;
  scrollContainerRef: RefObject<HTMLDivElement | null>;
}

interface SkillGroup {
  label: string;
  items: string[];
}

interface SkillCategory {
  number: string;
  title: string;
  tilt: number;
  groups: SkillGroup[];
}

const SKILL_CATEGORIES: SkillCategory[] = [
  {
    number: "01",
    title: "Web Dev, Tools & AI",
    tilt: -1.1,
    groups: [
      {
        label: "Web Development",
        items: [
          "HTML",
          "CSS",
          "JavaScript",
          "WordPress",
          "GoHighLevel",
          "Elementor",
        ],
      },
      {
        label: "Dev Tools & Cloud",
        items: [
          "Cursor",
          "Google Antigravity",
          "Vercel",
          "Railway",
          "Supabase",
        ],
      },
      {
        label: "AI Tools",
        items: ["ChatGPT", "Claude", "Gemini", "Midjourney"],
      },
    ],
  },
  {
    number: "02",
    title: "UI/UX & Web Design",
    tilt: 0.9,
    groups: [
      {
        label: "UI/UX & Prototyping",
        items: ["Figma", "Adobe XD"],
      },
    ],
  },
  {
    number: "03",
    title: "Visual & Motion",
    tilt: -0.7,
    groups: [
      {
        label: "Graphic Design Tools",
        items: [
          "Adobe Photoshop",
          "Adobe Illustrator",
          "Adobe Lightroom Classic",
          "Canva",
        ],
      },
      {
        label: "Video Editing",
        items: ["Adobe Premiere Pro", "CapCut"],
      },
    ],
  },
];

// Subtle crumpled archival paper lighting + crease texture (pure inline SVG, zero external assets)
const CRUMPLED_PAPER_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 360 360' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='paper'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.028' numOctaves='5' seed='11' result='noise'/%3E%3CfeDiffuseLighting in='noise' lighting-color='%23ffffff' surfaceScale='1.6'%3E%3CfeDistantLight azimuth='42' elevation='62'/%3E%3C/feDiffuseLighting%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23paper)'/%3E%3C/svg%3E")`;

export default function AboutMeContent({
  isDark,
  scrollContainerRef,
}: AboutMeContentProps) {
  const colors = isDark
    ? {
        ink: "#f2f2f2",
        muted: "rgba(242, 242, 242, 0.72)",
        cardBorder: "rgba(242, 242, 242, 0.16)",
        placeholderBg: "#171717",
      }
    : {
        ink: "#161616",
        muted: "rgba(22, 22, 22, 0.74)",
        cardBorder: "rgba(22, 22, 22, 0.16)",
        placeholderBg: "#f1f1f1",
      };

  const revealViewport = {
    root: scrollContainerRef,
    once: true,
    amount: 0.15 as const,
  };

  return (
    <div className="flex flex-col gap-8 @md:gap-10 pb-6">
      {/* SECTION 1: Hero Split — Left Intro & Download CV | Right Portrait Placeholder */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 @xl:grid-cols-12 gap-6 @3xl:gap-8 items-center"
      >
        {/* Left Column */}
        <div className="@xl:col-span-7 flex flex-col items-start">
          <p
            style={{ color: colors.muted }}
            className="font-mono text-xs @md:text-[13px] font-bold tracking-[0.14em] uppercase"
          >
            Web Developer &amp; Designer
          </p>

          {/* Extra top clearance for Evermore's tall ascenders */}
          <h3
            style={{ color: colors.ink }}
            className="mt-4 pt-1 font-display font-bold text-3xl @md:text-4xl @3xl:text-[48px] leading-[1.2] tracking-tight"
          >
            I&apos;m <span className="text-[#E4062F]">Lovell</span>.
          </h3>

          <p
            style={{ color: colors.muted }}
            className="mt-4 font-sans text-[15px] @3xl:text-[16px] leading-relaxed max-w-[520px]"
          >
            A digital creative blending web development and graphic design to
            bring ideas to life. I specialize in shaping digital experiences
            that are visually engaging, intuitive to use, and tailored to every
            project&apos;s goals.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <motion.a
              href="/cv/Lovell-CV.pdf"
              download
              whileHover={{ y: -2 }}
              whileTap={{ y: 0, scale: 0.98 }}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 bg-[#E4062F] hover:bg-[#c90529] text-white font-sans font-bold text-xs @3xl:text-[13px] tracking-[0.06em] uppercase transition-colors cursor-pointer"
            >
              <Download size={15} strokeWidth={2.4} />
              <span>Download CV</span>
            </motion.a>
          </div>
        </div>

        {/* Right Column: Framed Portrait with Overlapping Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="@xl:col-span-5 relative pb-3 w-full max-w-[280px] mx-auto @xl:max-w-none @xl:mx-0"
        >
          <div
            style={{
              backgroundColor: colors.placeholderBg,
              borderColor: colors.cardBorder,
            }}
            className="relative w-full aspect-[4/5] max-h-[350px] border-2 overflow-hidden group"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/about-portrait.jpg"
              alt="Lovell"
              className="h-full w-full object-cover object-center scale-[1.09] transition-transform duration-500 ease-out group-hover:scale-[1.13]"
            />

            {/* Subtle bottom vignette so the red sticker badge pops cleanly */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent"
            />

            <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 z-10 h-4 w-4 border-t-2 border-l-2 border-[#E4062F]" />
            <span aria-hidden="true" className="pointer-events-none absolute top-3 right-3 z-10 h-4 w-4 border-t-2 border-r-2 border-[#E4062F]" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 z-10 h-4 w-4 border-b-2 border-l-2 border-[#E4062F]" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 z-10 h-4 w-4 border-b-2 border-r-2 border-[#E4062F]" />
          </div>

          {/* Overlapping comic sticker badge anchored onto the bottom of the portrait */}
          <div
            style={{
              boxShadow: isDark ? "4px 4px 0 #ffffff" : "4px 4px 0 #161616",
              borderColor: isDark ? "#ffffff" : "#161616",
            }}
            className="absolute bottom-0 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 @md:gap-2 px-2.5 @md:px-3.5 py-1.5 @md:py-2 bg-[#E4062F] text-white border-[1.5px] -rotate-[1.5deg] select-none whitespace-nowrap"
          >
            <span className="h-1.5 w-1.5 @md:h-2 @md:w-2 rounded-full bg-[#FDE018] shrink-0" />
            <span className="font-sans font-black italic text-[10px] @md:text-[11px] @3xl:text-[12px] tracking-[0.09em] @md:tracking-[0.1em] uppercase leading-none">
              Meet the man behind the mask
            </span>
          </div>
        </motion.div>
      </motion.section>

      {/* SECTION 2: Skills and Abilities — Pinned Red Sticky Notes with Prominent Skills */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={revealViewport}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col gap-5"
      >
        <div>
          <h4
            style={{ color: colors.ink }}
            className="font-sans font-extrabold text-2xl @md:text-[28px] leading-tight tracking-tight"
          >
            Skills and Abilities
          </h4>
        </div>

        <div className="grid grid-cols-1 @xl:grid-cols-2 @3xl:grid-cols-3 gap-6 items-stretch pt-4">
          {SKILL_CATEGORIES.map((category, idx) => (
            <motion.div
              key={category.number}
              initial={{ opacity: 0, y: 20, rotate: category.tilt * 1.4 }}
              whileInView={{ opacity: 1, y: 0, rotate: category.tilt }}
              whileHover={{ y: -5, rotate: 0 }}
              viewport={revealViewport}
              transition={{
                duration: 0.45,
                delay: idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                backgroundColor: "#E4062F",
                boxShadow: isDark
                  ? "0 18px 30px -12px rgba(0, 0, 0, 0.65), 4px 5px 0 rgba(0, 0, 0, 0.35)"
                  : "0 16px 26px -12px rgba(22, 22, 22, 0.38), 4px 5px 0 rgba(22, 22, 22, 0.16)",
              }}
              className="relative p-5 @md:p-6 pt-8 flex flex-col gap-5 text-white overflow-visible"
            >
              {/* Realistic 3D pushpin pinned at the top center of each red sticky note */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 z-30 flex items-center justify-center"
              >
                {/* Cast pin shadow onto the sticky note */}
                <span className="absolute top-3 left-1.5 h-4 w-4 rounded-full bg-black/35 blur-[2px]" />
                {/* Metallic pin needle/stem entering the paper */}
                <span className="absolute top-3.5 left-1/2 -translate-x-1/2 h-2.5 w-[2.5px] rounded-full bg-[#161616]/85" />
                {/* Pushpin outer rim */}
                <span className="relative h-6 w-6 rounded-full bg-[#161616] border-2 border-[#f2f2f2] shadow-[0_3px_6px_rgba(0,0,0,0.45)] flex items-center justify-center">
                  {/* Inner domed cap */}
                  <span className="h-3.5 w-3.5 rounded-full bg-gradient-to-br from-[#3a3a3a] to-[#0f0f0f] flex items-start justify-start p-[2px]">
                    {/* Glossy specular pin highlight */}
                    <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
                  </span>
                </span>
              </div>

              {/* Clipped inner texture layer so paper grain & corner fold stay cleanly inside our exact #E4062F red */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                <div
                  style={{
                    backgroundImage: CRUMPLED_PAPER_SVG,
                    backgroundSize: "cover",
                  }}
                  className="absolute inset-0 opacity-[0.14] mix-blend-soft-light"
                />
                <div
                  style={{
                    backgroundImage:
                      "linear-gradient(132deg, rgba(255,255,255,0.12) 0%, transparent 40%, rgba(255,255,255,0.08) 58%, transparent 100%)",
                  }}
                  className="absolute inset-0"
                />
                {/* Subtle folded bottom-right sticky note corner */}
                <span
                  className="absolute bottom-0 right-0 w-0 h-0 border-l-[22px] border-l-black/20 border-b-[22px] border-b-transparent"
                  style={{
                    borderBottomColor: isDark ? "#1e1e1e" : "#ffffff",
                  }}
                />
              </div>

              {/* Sticky Note Header */}
              <div className="relative z-10 flex items-baseline justify-between gap-2 pb-3 border-b border-white/25">
                <h5 className="font-sans font-black text-[16px] @3xl:text-[17px] tracking-tight uppercase leading-tight text-white">
                  {category.title}
                </h5>
                <span className="font-mono text-xs font-extrabold tracking-[0.14em] text-[#FDE018] shrink-0">
                  {category.number}
                </span>
              </div>

              {/* Prominent Skills List */}
              <div className="relative z-10 flex flex-col gap-4 pb-2">
                {category.groups.map((group) => (
                  <div key={group.label} className="flex flex-col gap-2.5">
                    <span className="font-mono text-[10px] font-bold tracking-[0.15em] uppercase text-white/85">
                      {group.label}
                    </span>

                    <div className="flex flex-wrap gap-2">
                      {group.items.map((tool) => (
                        <span
                          key={tool}
                          className="px-3 py-1.5 bg-white text-[#161616] border border-[#161616]/20 font-sans text-[13px] @3xl:text-[13.5px] font-bold tracking-tight leading-none shadow-[2px_2px_0_rgba(22,22,22,0.28)] transition-all hover:bg-[#161616] hover:text-white hover:-translate-y-0.5"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
