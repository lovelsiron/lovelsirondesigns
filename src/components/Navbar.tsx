"use client";

import Link from "next/link";
import { Mail, Linkedin } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";

export default function Navbar() {
    const { scrollY } = useScroll();

    // No background color change, just keep it transparent to see the blur alone
    const backgroundColor = "rgba(25, 25, 25, 0)";

    // Smoothly transform blur from 0px to 12px over 200px of scroll
    const backdropFilter = useTransform(
        scrollY,
        [0, 200],
        ["blur(0px)", "blur(12px)"]
    );

    // Smoothly transform horizontal padding/height for a subtle scale effect
    const paddingY = useTransform(scrollY, [0, 200], ["2rem", "1.25rem"]);

    return (
        <motion.header
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            style={{
                backgroundColor,
                backdropFilter,
                WebkitBackdropFilter: backdropFilter as any, // For Safari support
            }}
            className="fixed top-0 left-0 w-full z-50"
        >
            <motion.div
                style={{ paddingTop: paddingY, paddingBottom: paddingY }}
                className="max-w-7xl mx-auto px-6 md:px-12 flex justify-between items-center"
            >
                <nav className="hidden md:flex gap-12 text-sm font-semibold tracking-widest uppercase">
                    <Link href="#work" className="hover:text-accent transition-colors">Work</Link>
                    <Link href="#about" className="hover:text-accent transition-colors">About</Link>
                    <Link href="#contact" className="hover:text-accent transition-colors">Contact</Link>
                </nav>

                <Link href="/" className="absolute left-1/2 -translate-x-1/2 text-4xl font-extrabold tracking-tighter text-accent lowercase">
                    lovel
                </Link>

                <div className="flex gap-6 items-center">
                    <a href="https://www.behance.net/lovel_designs" target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center border border-white/20 rounded-full hover:border-accent hover:text-accent transition-all">
                        <span className="text-[10px] font-bold">Be</span>
                    </a>
                    <a href="mailto:contact@lovel.design" className="w-8 h-8 flex items-center justify-center border border-white/20 rounded-full hover:border-accent hover:text-accent transition-all">
                        <Mail size={14} />
                    </a>
                    <a href="#" className="w-8 h-8 flex items-center justify-center border border-white/20 rounded-full hover:border-accent hover:text-accent transition-all">
                        <Linkedin size={14} />
                    </a>
                </div>
            </motion.div>
        </motion.header>
    );
}
