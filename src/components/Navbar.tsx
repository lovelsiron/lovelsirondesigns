"use client";

import Link from "next/link";
import { Mail, Instagram, Aperture } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function Navbar() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const { scrollY } = useScroll();

    // Avoid hydration mismatch
    useEffect(() => {
        setMounted(true);
    }, []);

    const backgroundColor = useTransform(
        scrollY,
        [0, 100],
        ["rgba(var(--background-rgb), 0)", "rgba(var(--background-rgb), 0.8)"]
    );

    const backdropFilter = useTransform(
        scrollY,
        [0, 100],
        ["blur(0px)", "blur(12px)"]
    );

    const paddingY = useTransform(scrollY, [0, 100], ["2rem", "1rem"]);

    if (!mounted) return null;

    const isDark = theme === "dark";

    return (
        <motion.header
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            style={{
                backdropFilter,
                WebkitBackdropFilter: backdropFilter as any,
            }}
            className="fixed top-0 left-0 w-full z-50 border-b border-transparent data-[scrolled=true]:border-[var(--nav-border)] transition-colors duration-300"
        >
            <motion.div
                style={{ paddingTop: paddingY, paddingBottom: paddingY }}
                className="max-w-[1400px] mx-auto px-6 md:px-12 grid grid-cols-3 items-center"
            >
                {/* Left: Navigation */}
                <div className="nav-pill-group justify-start">
                    <Link href="#stills" className="btn-pill">Stills</Link>
                    <Link href="#motion" className="btn-pill">Motion</Link>
                    <Link href="#about" className="btn-pill">About</Link>
                </div>

                {/* Center: Logo */}
                <div className="flex justify-center">
                    <Link href="/" className="text-3xl font-serif tracking-tight hover:opacity-70 transition-opacity">
                        Lovel
                    </Link>
                </div>

                {/* Right: Socials & Theme Switch */}
                <div className="nav-pill-group justify-end">
                    <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="btn-pill hidden lg:flex items-center gap-2">
                        Instagram
                    </a>
                    <a href="mailto:contact@lovel.design" className="btn-pill hidden lg:flex items-center gap-2">
                        Email
                    </a>

                    {/* F-stop Theme Switch */}
                    <button
                        onClick={() => setTheme(isDark ? "light" : "dark")}
                        className="btn-pill flex items-center gap-3 pr-2 min-w-[100px] justify-between group"
                    >
                        <span className="font-mono text-[11px]">
                            {isDark ? "F.24" : "F.1.4"}
                        </span>
                        <div className={`transition-transform duration-500 ${isDark ? 'rotate-0' : 'rotate-180'}`}>
                            <Aperture size={16} className="text-foreground group-hover:text-accent transition-colors" />
                        </div>
                    </button>
                </div>
            </motion.div>
        </motion.header>
    );
}
