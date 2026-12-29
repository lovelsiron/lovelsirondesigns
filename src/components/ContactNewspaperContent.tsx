"use client";

import { FormEvent, RefObject, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  Scissors,
  Send,
} from "lucide-react";

interface ContactNewspaperContentProps {
  isDark: boolean;
  scrollContainerRef: RefObject<HTMLDivElement | null>;
}

const INQUIRY_TOPICS = [
  "Web Design",
  "Web Dev",
  "Graphics",
  "Collab / Role",
  "Say Hi",
] as const;

// Subtle newsprint paper grain SVG (pure inline data URI, zero external assets)
const NEWSPRINT_TEXTURE_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 280 280' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='np'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' seed='7' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23np)'/%3E%3C/svg%3E")`;

const EMAIL_ADDRESS = "lovelsiron.designs@gmail.com";

export default function ContactNewspaperContent({
  isDark,
  scrollContainerRef,
}: ContactNewspaperContentProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<string>("Web Design");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const revealViewport = {
    root: scrollContainerRef,
    once: true,
    amount: 0.12 as const,
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback copy for older contexts
      const el = document.createElement("textarea");
      el.value = EMAIL_ADDRESS;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const subject = `[${topic}] Inquiry from ${name.trim() || "Portfolio Visitor"}`;
    const bodyLines = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Topic: ${topic}`,
      "",
      "Message:",
      message.trim(),
    ];
    const mailtoUrl = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyLines.join("\n"))}`;

    window.location.href = mailtoUrl;
    setSubmitted(true);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18, rotate: -0.4 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.5, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
      style={{
        backgroundColor: "#f2ede2",
        color: "#141414",
        boxShadow: isDark
          ? "0 18px 34px -14px rgba(0, 0, 0, 0.72), 4px 4px 0 rgba(255, 255, 255, 0.12)"
          : "0 12px 24px -14px rgba(20, 20, 20, 0.25), 4px 4px 0 rgba(20, 20, 20, 0.12)",
      }}
      className="relative w-full border-2 border-[#141414] overflow-hidden select-text"
    >
      {/* Authentic newsprint grain + subtle folded broadsheet crease */}
      <div
        aria-hidden="true"
        style={{ backgroundImage: NEWSPRINT_TEXTURE_SVG }}
        className="pointer-events-none absolute inset-0 opacity-[0.075] mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(180deg, transparent 48%, rgba(20,20,20,0.05) 49.8%, rgba(255,255,255,0.22) 50.2%, transparent 52%)",
        }}
        className="pointer-events-none absolute inset-0"
      />

      <div className="relative z-10 p-3.5 @md:p-5 @3xl:p-6 flex flex-col gap-3.5">
        {/* TOP TEASER EARS — Classic Daily Bugle dual promo boxes */}
        <div className="grid grid-cols-1 @md:grid-cols-2 border-2 border-[#141414] bg-[#ebe4d4]/70">
          <div className="px-3 py-1.5 @md:border-r-2 border-b @md:border-b-0 border-[#141414] text-center">
            <p className="font-sans font-extrabold text-[10px] @md:text-[11px] uppercase tracking-[0.06em] leading-tight text-[#141414]">
              Open For Freelance &amp; Full-Time Roles
            </p>
            <p className="font-mono text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#141414]/65 mt-0.5">
              Remote Worldwide · Page 01
            </p>
          </div>
          <div className="px-3 py-1.5 text-center">
            <p className="font-sans font-extrabold text-[10px] @md:text-[11px] uppercase tracking-[0.06em] leading-tight text-[#141414]">
              Direct Line To Lovell&apos;s Creative Desk
            </p>
            <p className="font-mono text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#141414]/65 mt-0.5">
              24-Hour Response · Page 04
            </p>
          </div>
        </div>

        {/* ICONIC DAILY BUGLE-STYLE RED MASTHEAD */}
        <header className="relative bg-[#E4062F] border-2 border-[#141414] px-3 @md:px-5 py-2.5 @md:py-3 overflow-hidden">
          {/* Subtle newsprint halftone dots across red masthead */}
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                "radial-gradient(rgba(20,20,20,0.22) 1px, transparent 1px)",
              backgroundSize: "5px 5px",
            }}
            className="pointer-events-none absolute inset-0 opacity-35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[3px] border border-white/30"
          />

          <div className="relative z-10 flex items-center justify-center gap-2 @md:gap-4">
            <span
              style={{
                fontFamily: 'Georgia, "Times New Roman", Times, serif',
                textShadow: "2px 2px 0 rgba(20, 20, 20, 0.55)",
              }}
              className="font-black text-white uppercase tracking-[0.04em] text-[22px] @sm:text-[26px] @md:text-[38px] @3xl:text-[46px] leading-none"
            >
              DAILY
            </span>

            {/* Stamped circular Bugle / Vinyl-Horn crest seal */}
            <div className="relative shrink-0 h-9 w-9 @sm:h-10 @sm:w-10 @md:h-13 @md:w-13 rounded-full bg-[#f2ede2] border-[2.5px] border-[#141414] shadow-[2px_2px_0_rgba(20,20,20,0.55)] flex items-center justify-center">
              <div className="h-[82%] w-[82%] rounded-full border border-dashed border-[#141414]/65 flex items-center justify-center">
                <svg
                  viewBox="0 0 36 36"
                  className="h-5 w-5 @sm:h-6 @sm:w-6 @md:h-7 @md:w-7 text-[#141414]"
                  fill="none"
                  aria-hidden="true"
                >
                  {/* Classic bugle horn silhouette */}
                  <path
                    d="M6 21.5L23.5 11.5L27 17.8L9.2 25.2L6 21.5Z"
                    fill="#141414"
                  />
                  <path
                    d="M23 10.5C25.2 9.4 27.9 10.5 29.2 13C30.4 15.5 29.7 18.3 27.5 19.4L23 10.5Z"
                    fill="#E4062F"
                    stroke="#141414"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M11 24.5C12.5 27.5 16.5 28.4 19.6 26.8C22 25.5 22.8 22.9 21.7 20.6"
                    stroke="#141414"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="6.5" cy="23.5" r="1.6" fill="#E4062F" />
                </svg>
              </div>
            </div>

            <span
              style={{
                fontFamily: 'Georgia, "Times New Roman", Times, serif',
                textShadow: "2px 2px 0 rgba(20, 20, 20, 0.55)",
              }}
              className="font-black text-white uppercase tracking-[0.04em] text-[22px] @sm:text-[26px] @md:text-[38px] @3xl:text-[46px] leading-none"
            >
              LOVELL
            </span>
          </div>
        </header>

        {/* DATELINE METADATA BAR */}
        <div className="flex flex-wrap items-center justify-between gap-2 py-1 border-y-2 border-[#141414] font-mono text-[9.5px] @md:text-[10px] font-bold uppercase tracking-[0.14em] text-[#141414]">
          <span>VOL. 04 · NO. 2026</span>
          <span className="hidden @md:inline">SPECIAL CONTACT EDITION</span>
          <span className="text-[#E4062F]">INQUIRIES: FREE</span>
        </div>

        {/* MEGA TABLOID FRONT-PAGE HEADLINE */}
        <div className="flex flex-col items-center text-center pt-0.5">
          <h3
            style={{
              fontFamily:
                'Impact, "Arial Narrow", "Haettenschweiler", var(--font-sans), sans-serif',
            }}
            className="w-full text-[38px] @sm:text-[46px] @md:text-[62px] @3xl:text-[72px] font-black uppercase tracking-[0.02em] leading-[0.88] text-[#141414] scale-y-[1.06]"
          >
            WANTED!
          </h3>

          {/* Inverted black sub-headline bar — classic Daily Bugle layout */}
          <div className="mt-2.5 w-full bg-[#141414] text-[#f2ede2] px-3 py-1.5 @md:py-2">
            <p className="font-sans font-black uppercase tracking-[0.1em] text-xs @md:text-[14px] @3xl:text-[15px] leading-snug">
              YOUR NEXT BIG PROJECT —{" "}
              <span className="text-[#FDE018]">SEND A TIP TO LOVELL TODAY</span>
            </p>
          </div>
        </div>

        {/* TWO-COLUMN BROADSHEET BODY */}
        <div className="grid grid-cols-1 @2xl:grid-cols-12 gap-5 pt-1 border-t border-[#141414]/40">
          {/* LEFT COLUMN (7 cols): Newsroom Dispatch Form */}
          <div className="@2xl:col-span-7 @2xl:pr-5 @2xl:border-r @2xl:border-[#141414]/35 flex flex-col gap-3.5 pt-2">
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#141414]/40">
              <span className="font-sans font-black text-xs uppercase tracking-[0.12em] text-[#141414]">
                File A Dispatch
              </span>
              <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#141414]/65">
                By Lovell Siron · Desk 04
              </span>
            </div>

            {/* Editorial lead-in with authentic newspaper Drop Cap */}
            <p
              style={{
                fontFamily: 'Georgia, "Times New Roman", Times, serif',
              }}
              className="text-[13.5px] @md:text-[14px] leading-relaxed text-[#141414]/90"
            >
              <span className="float-left mr-2 mt-0.5 px-2 py-0.5 bg-[#141414] text-[#f2ede2] font-black text-2xl leading-none font-sans">
                G
              </span>
              ot a website to launch, a brand that needs teeth, or a creative
              concept waiting to take shape? Send your scoop directly to the
              desk below and I&apos;ll get back to you promptly.
            </p>

            {/* Interactive Newsprint Dispatch Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-3 mt-1">
              <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#141414]/80">
                    Reporter Name *
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Peter Parker"
                    className="w-full px-2.5 py-2 bg-[#faf7f0] border-[1.5px] border-[#141414] font-sans text-[13.5px] font-medium text-[#141414] placeholder:text-[#141414]/40 focus:outline-none focus:border-[#E4062F] focus:ring-1 focus:ring-[#E4062F] transition-colors"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#141414]/80">
                    Return Address (Email) *
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-2.5 py-2 bg-[#faf7f0] border-[1.5px] border-[#141414] font-sans text-[13.5px] font-medium text-[#141414] placeholder:text-[#141414]/40 focus:outline-none focus:border-[#E4062F] focus:ring-1 focus:ring-[#E4062F] transition-colors"
                  />
                </label>
              </div>

              {/* Newspaper Category Stamp Selector */}
              <div className="flex flex-col gap-1.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#141414]/80">
                  Section / Topic
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {INQUIRY_TOPICS.map((item) => {
                    const active = topic === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setTopic(item)}
                        className={`px-2.5 py-1 border border-[#141414] font-sans text-[11px] font-extrabold uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                          active
                            ? "bg-[#E4062F] text-white border-[#141414]"
                            : "bg-[#faf7f0] text-[#141414] hover:bg-[#141414] hover:text-[#f2ede2]"
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#141414]/80">
                  The Scoop (Project Details) *
                </span>
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your timeline, idea, or what we're building together..."
                  className="w-full px-2.5 py-2 bg-[#faf7f0] border-[1.5px] border-[#141414] font-sans text-[13.5px] font-medium text-[#141414] placeholder:text-[#141414]/40 focus:outline-none focus:border-[#E4062F] focus:ring-1 focus:ring-[#E4062F] transition-colors resize-none"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <motion.button
                  type="submit"
                  whileHover={{ y: -2 }}
                  whileTap={{ y: 0, scale: 0.98 }}
                  style={{ boxShadow: "3px 3px 0 #141414" }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E4062F] hover:bg-[#c90529] text-white border-[1.5px] border-[#141414] font-sans font-black text-xs uppercase tracking-[0.1em] transition-colors cursor-pointer"
                >
                  <Send size={13} strokeWidth={2.5} />
                  <span>Send To Press</span>
                </motion.button>

                <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#141414]/65">
                  Opens your mail client pre-filled
                </span>
              </div>

              {submitted && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-1 px-3 py-2 bg-[#141414] text-[#f2ede2] border-l-4 border-[#E4062F] flex items-center justify-between gap-2"
                >
                  <p className="font-sans text-xs font-bold leading-snug">
                    <span className="text-[#FDE018] uppercase tracking-wider mr-1.5">
                      Extra!
                    </span>
                    Dispatch ready in your email app. You can also copy my email
                    on the right.
                  </p>
                </motion.div>
              )}
            </form>
          </div>

          {/* RIGHT COLUMN (5 cols): Front-Page Photo + Cut-Out Direct Wire Classifieds */}
          <motion.aside
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={revealViewport}
            transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="@2xl:col-span-5 flex flex-col gap-4 pt-2"
          >
            {/* Front-Page Newsroom Photo Box */}
            <figure className="flex flex-col gap-1.5">
              <div className="relative w-full aspect-[4/3] border-2 border-[#141414] overflow-hidden bg-[#141414]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/cover-contact.jpg"
                  alt="Lovell direct hotline telephone"
                  className="w-full h-full object-cover contrast-110"
                />

                {/* Subtle halftone newsprint dot overlay on photo */}
                <div
                  aria-hidden="true"
                  style={{
                    backgroundImage:
                      "radial-gradient(rgba(20,20,20,0.28) 1px, transparent 1px)",
                    backgroundSize: "4px 4px",
                  }}
                  className="pointer-events-none absolute inset-0 opacity-35"
                />

                {/* Iconic Daily Bugle diagonal "SPECIAL EDITION" corner ribbon */}
                <div className="pointer-events-none absolute bottom-3 -right-8 w-36 py-1 bg-[#E4062F] border-y border-white/75 text-center -rotate-[26deg] shadow-[0_2px_6px_rgba(0,0,0,0.5)]">
                  <span className="font-sans font-black text-[9px] uppercase tracking-[0.14em] text-white">
                    Special Edition
                  </span>
                </div>
              </div>

              <figcaption
                style={{
                  fontFamily: 'Georgia, "Times New Roman", Times, serif',
                }}
                className="text-[11px] italic leading-snug text-[#141414]/80 border-b border-[#141414]/35 pb-2"
              >
                <strong className="not-italic font-sans font-black uppercase text-[10px] tracking-[0.08em] text-[#E4062F] mr-1">
                  Exclusive:
                </strong>
                Lines are open at the studio — monitored daily for freelance
                builds, design systems, and creative collaborations.
              </figcaption>
            </figure>

            {/* Cut-Out Classifieds Box — Direct Wire Links */}
            <div className="relative p-3.5 border-2 border-dashed border-[#141414] bg-[#ebe4d4]/65 flex flex-col gap-2.5">
              {/* Tiny scissors clip-out mark */}
              <span
                aria-hidden="true"
                className="absolute -top-2.5 right-3 px-1 bg-[#f2ede2] text-[#141414]"
              >
                <Scissors size={13} strokeWidth={2.2} />
              </span>

              <div className="flex items-center justify-between gap-2 border-b border-[#141414]/30 pb-1.5">
                <span className="font-sans font-black text-[11px] uppercase tracking-[0.12em] text-[#141414]">
                  Direct Wire &amp; Press
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#E4062F]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E4062F] animate-pulse" />
                  Live
                </span>
              </div>

              {/* Email row with one-click copy */}
              <div className="flex items-center justify-between gap-2 bg-[#faf7f0] border border-[#141414] px-2.5 py-2">
                <a
                  href={`mailto:${EMAIL_ADDRESS}`}
                  className="min-w-0 flex items-center gap-2 text-[#141414] hover:text-[#E4062F] transition-colors"
                >
                  <Mail size={14} strokeWidth={2.2} className="shrink-0 text-[#E4062F]" />
                  <span className="font-mono text-[11px] font-bold truncate">
                    {EMAIL_ADDRESS}
                  </span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className={`shrink-0 inline-flex items-center gap-1 px-2 py-1 border border-[#141414] font-mono text-[9.5px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                    copied
                      ? "bg-[#E4062F] text-white"
                      : "bg-[#141414] text-[#f2ede2] hover:bg-[#E4062F]"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check size={11} strokeWidth={2.6} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={11} strokeWidth={2.2} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* Social Wire Links */}
              <div className="grid grid-cols-2 gap-2">
                <a
                  href="https://www.linkedin.com/in/lovellsiron/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-1.5 px-2.5 py-2 bg-[#faf7f0] hover:bg-[#141414] hover:text-[#f2ede2] border border-[#141414] transition-colors"
                >
                  <div className="min-w-0">
                    <span className="block font-mono text-[8.5px] font-bold uppercase tracking-[0.12em] opacity-65">
                      Network
                    </span>
                    <span className="block font-sans text-xs font-black uppercase tracking-tight">
                      LinkedIn
                    </span>
                  </div>
                  <ArrowUpRight
                    size={14}
                    strokeWidth={2.4}
                    className="shrink-0 text-[#E4062F] group-hover:text-[#FDE018] transition-colors"
                  />
                </a>

                <a
                  href="https://www.behance.net/lovel_designs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-1.5 px-2.5 py-2 bg-[#faf7f0] hover:bg-[#141414] hover:text-[#f2ede2] border border-[#141414] transition-colors"
                >
                  <div className="min-w-0">
                    <span className="block font-mono text-[8.5px] font-bold uppercase tracking-[0.12em] opacity-65">
                      Portfolio
                    </span>
                    <span className="block font-sans text-xs font-black uppercase tracking-tight">
                      Behance
                    </span>
                  </div>
                  <ArrowUpRight
                    size={14}
                    strokeWidth={2.4}
                    className="shrink-0 text-[#E4062F] group-hover:text-[#FDE018] transition-colors"
                  />
                </a>
              </div>
            </div>
          </motion.aside>
        </div>

        {/* BOTTOM DAILY BUGLE RED TICKER STRIP */}
        <footer className="bg-[#E4062F] border-2 border-[#141414] px-3 py-1.5 text-center">
          <p className="font-sans font-black text-[10px] @md:text-[11px] uppercase tracking-[0.14em] text-white">
            The Daily Lovell Always Delivers · Good Ideas Deserve To Take Shape · Exclusive Story Inside!
          </p>
        </footer>
      </div>
    </motion.article>
  );
}
