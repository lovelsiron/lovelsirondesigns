"use client";

import { FormEvent, RefObject, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Mail, MapPin, Send } from "lucide-react";
import { MorphingShapeWord } from "@/components/TextEffects";

interface ContactNewspaperContentProps {
  isDark: boolean;
  scrollContainerRef: RefObject<HTMLDivElement | null>;
}

// Subtle newsprint paper grain SVG (pure inline data URI, zero external assets)
const NEWSPRINT_TEXTURE_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 280 280' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='np'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' seed='7' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23np)'/%3E%3C/svg%3E")`;

const EMAIL_ADDRESS = "lovelsiron.designs@gmail.com";

export default function ContactNewspaperContent({
  isDark,
  scrollContainerRef,
}: ContactNewspaperContentProps) {
  void isDark;
  void scrollContainerRef;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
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
    const subject = `New Inquiry from ${name.trim() || "Portfolio Visitor"}`;
    const bodyLines = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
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
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      style={{
        backgroundColor: "#f2ede2",
        color: "#141414",
      }}
      className="relative min-h-full @2xl:h-full w-full flex flex-col font-sans select-text overflow-hidden"
    >
      {/* Full-bleed subtle newsprint paper grain */}
      <div
        aria-hidden="true"
        style={{ backgroundImage: NEWSPRINT_TEXTURE_SVG }}
        className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-multiply"
      />

      <div className="relative z-10 flex-1 min-h-0 p-4 sm:p-5 xl:p-6 flex flex-col gap-4">
        {/* ICONIC DAILY BUGLE RED MASTHEAD */}
        <header className="relative shrink-0 bg-[#E4062F] border-2 border-[#141414] px-3 @md:px-5 py-2.5 @md:py-3 overflow-hidden">
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                "radial-gradient(rgba(20,20,20,0.22) 1px, transparent 1px)",
              backgroundSize: "5px 5px",
            }}
            className="pointer-events-none absolute inset-0 opacity-30"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[3px] border border-white/30"
          />

          <div className="relative z-10 flex items-center justify-center gap-2.5 @md:gap-4">
            <span
              style={{
                fontFamily:
                  'var(--font-bugle-masthead), Georgia, "Times New Roman", serif',
                textShadow: "2px 2px 0 rgba(20, 20, 20, 0.55)",
              }}
              className="font-black text-white uppercase tracking-[0.04em] text-[22px] @sm:text-[28px] @md:text-[36px] @3xl:text-[42px] leading-none"
            >
              DAILY
            </span>

            {/* Circular Bugle Crest Seal & Icon */}
            <div className="relative shrink-0 h-10 w-10 @sm:h-11 @sm:w-11 @md:h-13 @md:w-13 @3xl:h-14 @3xl:w-14 rounded-full bg-[#f2ede2] border-[2.5px] border-[#141414] shadow-[2px_2px_0_rgba(20,20,20,0.5)] flex items-center justify-center">
              <div className="h-[86%] w-[86%] rounded-full border border-dashed border-[#141414]/65 flex items-center justify-center">
                <svg
                  viewBox="0 0 36 36"
                  className="h-6 w-6 @sm:h-7 @sm:w-7 @md:h-8 @md:w-8 @3xl:h-9 @3xl:w-9 text-[#141414]"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M5 21.8L23.8 10.6L27.8 17.6L8.8 25.8L5 21.8Z"
                    fill="#141414"
                  />
                  <path
                    d="M23.2 9.5C25.6 8.3 28.6 9.5 30 12.4C31.4 15.2 30.6 18.4 28.2 19.6L23.2 9.5Z"
                    fill="#E4062F"
                    stroke="#141414"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M10.8 25C12.5 28.3 16.9 29.2 20.3 27.4C22.9 26 23.8 23.1 22.6 20.6"
                    stroke="#141414"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <circle cx="5.6" cy="23.8" r="1.9" fill="#E4062F" />
                </svg>
              </div>
            </div>

            <span
              style={{
                fontFamily:
                  'var(--font-bugle-masthead), Georgia, "Times New Roman", serif',
                textShadow: "2px 2px 0 rgba(20, 20, 20, 0.55)",
              }}
              className="font-black text-white uppercase tracking-[0.04em] text-[22px] @sm:text-[28px] @md:text-[36px] @3xl:text-[42px] leading-none"
            >
              BUGLE
            </span>
          </div>
        </header>

        {/* DAILY BUGLE TABLOID HEADLINE + MORPHING SHAPE EFFECT + BODY TEXT */}
        <div className="shrink-0 border-y-2 border-[#141414] py-2.5 text-center flex flex-col items-center gap-1">
          <h3
            style={{
              fontFamily:
                'var(--font-bugle-headline), Impact, "Arial Narrow", sans-serif',
            }}
            className="uppercase tracking-[0.02em] text-[24px] @sm:text-[30px] @md:text-[38px] @3xl:text-[46px] leading-[1.02] text-[#141414]"
          >
            Let&apos;s bring your ideas to{" "}
            <MorphingShapeWord inkColor="#141414" uppercase />.
          </h3>
          <p className="font-sans text-[14.5px] @md:text-[16.5px] @3xl:text-[18px] font-semibold leading-snug text-[#141414]/85 max-w-[680px]">
            Let&apos;s collaborate and turn your ideas into something beautiful.
            Always for the art.
          </p>
        </div>

        {/* MAIN LAYOUT: Dynamically fills 100% of remaining window height with zero wasted bottom space */}
        <div className="flex-1 min-h-0 grid grid-cols-1 @2xl:grid-cols-12 gap-4 @3xl:gap-6 items-stretch">
          {/* LEFT / MAIN: Prominent Contact Form filling full column height */}
          <form
            onSubmit={handleSubmit}
            className="@2xl:col-span-8 @2xl:pr-6 @2xl:border-r @2xl:border-[#141414]/30 flex flex-col gap-3 h-full min-h-0"
          >
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-3 shrink-0">
              <label className="flex flex-col gap-1">
                <span className="font-sans text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#141414]">
                  Name *
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 bg-[#faf7f0] border-2 border-[#141414] font-sans text-[14px] font-medium text-[#141414] placeholder:text-[#141414]/40 focus:outline-none focus:border-[#E4062F] transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-sans text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#141414]">
                  Email *
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 bg-[#faf7f0] border-2 border-[#141414] font-sans text-[14px] font-medium text-[#141414] placeholder:text-[#141414]/40 focus:outline-none focus:border-[#E4062F] transition-colors"
                />
              </label>
            </div>

            <label className="flex-1 min-h-0 flex flex-col gap-1">
              <span className="font-sans text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#141414]">
                Message *
              </span>
              <textarea
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about your project..."
                className="flex-1 min-h-[110px] w-full px-3.5 py-2.5 bg-[#faf7f0] border-2 border-[#141414] font-sans text-[14px] font-medium text-[#141414] placeholder:text-[#141414]/40 focus:outline-none focus:border-[#E4062F] transition-colors resize-none"
              />
            </label>

            <div className="shrink-0 flex flex-wrap items-center gap-3">
              <motion.button
                type="submit"
                whileHover={{ y: -2 }}
                whileTap={{ y: 0, scale: 0.98 }}
                style={{ boxShadow: "3px 3px 0 #141414" }}
                className="h-[42px] inline-flex items-center gap-2 px-6 bg-[#E4062F] hover:bg-[#c90529] text-white border-2 border-[#141414] font-sans font-black text-xs uppercase tracking-[0.08em] transition-colors cursor-pointer"
              >
                <Send size={13} strokeWidth={2.5} />
                <span>Send Message</span>
              </motion.button>

              {submitted && (
                <motion.span
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="font-sans text-xs font-bold text-[#141414]"
                >
                  Opened in your email app.
                </motion.span>
              )}
            </div>
          </form>

          {/* RIGHT: Photo flex-fills available vertical height above Nameplate + Email + Socials */}
          <aside className="@2xl:col-span-4 flex flex-col gap-3 h-full min-h-0">
            <div className="relative flex-1 min-h-[130px] aspect-[16/9] @2xl:aspect-auto w-full border-2 border-[#141414] overflow-hidden bg-[#141414]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/cover-contact.jpg"
                alt="Contact"
                className="absolute inset-0 w-full h-full object-cover contrast-110"
              />
              <div
                aria-hidden="true"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(20,20,20,0.25) 1px, transparent 1px)",
                  backgroundSize: "4px 4px",
                }}
                className="pointer-events-none absolute inset-0 opacity-30"
              />
            </div>

            {/* Identity Block: Name, Role & Location */}
            <div className="shrink-0 border-y-2 border-[#141414] py-2 flex flex-col gap-0.5">
              <p className="font-sans font-black text-[15px] uppercase tracking-tight leading-tight text-[#141414]">
                Lovell Siron
              </p>
              <p className="font-sans font-bold text-[11.5px] uppercase tracking-[0.06em] text-[#E4062F]">
                Web Developer &amp; Designer
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1.5 font-sans text-[11.5px] font-semibold text-[#141414]/75">
                <MapPin size={12} strokeWidth={2.2} className="shrink-0 text-[#E4062F]" />
                <span>Pampanga, Philippines</span>
              </p>
            </div>

            <div className="shrink-0 flex flex-col gap-2">
              {/* Direct Email + Icon-Only Red Copy Button */}
              <div className="flex items-center justify-between gap-2 bg-[#faf7f0] border-2 border-[#141414] pl-2.5 pr-1 py-1">
                <a
                  href={`mailto:${EMAIL_ADDRESS}`}
                  className="min-w-0 flex items-center gap-2 text-[#141414] hover:text-[#E4062F] transition-colors"
                >
                  <Mail size={14} strokeWidth={2.2} className="shrink-0 text-[#E4062F]" />
                  <span className="font-sans text-[11.5px] font-bold truncate">
                    {EMAIL_ADDRESS}
                  </span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  title={copied ? "Copied!" : "Copy email"}
                  aria-label={copied ? "Email copied" : "Copy email address"}
                  className="shrink-0 h-7 w-7 bg-[#E4062F] hover:bg-[#c90529] text-white border border-[#141414] flex items-center justify-center transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check size={13} strokeWidth={2.6} />
                  ) : (
                    <Copy size={13} strokeWidth={2.2} />
                  )}
                </button>
              </div>

              {/* Social Links with LinkedIn & Behance Logos (aligned flush with Send Message) */}
              <div className="grid grid-cols-2 gap-2">
                <a
                  href="https://www.linkedin.com/in/lovellsiron/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group h-[42px] flex items-center justify-between gap-1.5 px-2.5 bg-[#faf7f0] hover:bg-[#141414] hover:text-[#f2ede2] border-2 border-[#141414] transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-3.5 w-3.5 shrink-0 text-[#E4062F] group-hover:text-white transition-colors"
                      aria-hidden="true"
                    >
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                    <span className="font-sans text-[11.5px] font-extrabold uppercase tracking-tight truncate">
                      LinkedIn
                    </span>
                  </span>
                  <ArrowUpRight
                    size={13}
                    strokeWidth={2.4}
                    className="shrink-0 text-[#E4062F] group-hover:text-[#FDE018] transition-colors"
                  />
                </a>

                <a
                  href="https://www.behance.net/lovel_designs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group h-[42px] flex items-center justify-between gap-1.5 px-2.5 bg-[#faf7f0] hover:bg-[#141414] hover:text-[#f2ede2] border-2 border-[#141414] transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-4 w-4 shrink-0 text-[#E4062F] group-hover:text-white transition-colors"
                      aria-hidden="true"
                    >
                      <path d="M22 7h-7v-2h7v2zm1.726 10c-.442 1.297-2.029 3-5.101 3-3.074 0-5.564-1.729-5.564-5.675 0-3.91 2.325-5.92 5.466-5.92 3.082 0 4.964 1.782 5.375 4.426.078.506.109 1.188.095 2.14H15.97c.13 3.211 3.483 3.312 4.588 2.029h3.168zm-7.686-4h4.965c-.105-1.547-1.136-2.219-2.477-2.219-1.466 0-2.277.768-2.488 2.219zm-9.574 6.988H0V5.021h6.953c5.476.081 5.58 5.444 2.72 6.906 3.461 1.26 3.577 8.061-3.207 8.061zM3 11h3.584c2.508 0 2.906-3-.312-3H3v3zm3.391 3H3v3.016h3.341c3.055 0 2.868-3.016.05-3.016z" />
                    </svg>
                    <span className="font-sans text-[11.5px] font-extrabold uppercase tracking-tight truncate">
                      Behance
                    </span>
                  </span>
                  <ArrowUpRight
                    size={13}
                    strokeWidth={2.4}
                    className="shrink-0 text-[#E4062F] group-hover:text-[#FDE018] transition-colors"
                  />
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </motion.article>
  );
}
