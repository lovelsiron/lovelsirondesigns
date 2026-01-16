"use client";

import { motion } from "framer-motion";

export default function Hero() {
    return (
        <section className="relative min-h-screen flex flex-col justify-center items-center px-6 text-center">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
            >
                <h2 className="text-accent uppercase tracking-[0.3em] font-bold text-sm mb-6">
                    Designer & Creative Director
                </h2>
                <h1 className="text-6xl md:text-9xl font-black tracking-tighter leading-tight mb-8">
                    CRAFTING <br />
                    <span className="text-outline text-transparent" style={{ WebkitTextStroke: "1px white" }}>VISUAL</span> <br />
                    EXPERIENCES
                </h1>
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                    className="max-w-xl mx-auto text-lg text-white/60 mb-12"
                >
                    I help brands stand out through purposeful design, unique visual identities, and seamless web experiences.
                </motion.p>
                <motion.a
                    href="#work"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="btn-primary"
                >
                    View Portfolio
                </motion.a>
            </motion.div>

            <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute bottom-12 left-1/2 -translate-x-1/2"
            >
                <div className="w-[1px] h-16 bg-gradient-to-b from-accent to-transparent" />
            </motion.div>
        </section>
    );
}
