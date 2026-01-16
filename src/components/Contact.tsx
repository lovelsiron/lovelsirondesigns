"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

export default function Contact() {
    return (
        <section id="contact" className="py-32 px-6 md:px-12 bg-accent text-white">
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                    <div>
                        <h2 className="text-white/80 uppercase tracking-widest font-bold text-sm mb-6">Let's Connect</h2>
                        <h3 className="text-5xl md:text-7xl font-black mb-8 leading-tight">
                            HAVE A PROJECT <br />
                            IN MIND?
                        </h3>
                        <p className="text-xl text-white/90 max-w-md mb-12">
                            I'm always open to new challenges and creative collaborations. Let's build something exceptional together.
                        </p>
                    </div>

                    <div className="flex flex-col gap-6">
                        <a href="mailto:contact@lovel.design" className="group flex justify-between items-center py-8 border-b border-white/20 hover:border-white transition-all">
                            <span className="text-3xl font-bold">Email Me</span>
                            <ArrowUpRight className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" size={32} />
                        </a>
                        <a href="#" className="group flex justify-between items-center py-8 border-b border-white/20 hover:border-white transition-all">
                            <span className="text-3xl font-bold">Behance</span>
                            <ArrowUpRight className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" size={32} />
                        </a>
                        <a href="#" className="group flex justify-between items-center py-8 border-b border-white/20 hover:border-white transition-all">
                            <span className="text-3xl font-bold">LinkedIn</span>
                            <ArrowUpRight className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" size={32} />
                        </a>
                    </div>
                </div>

                <footer className="mt-32 pt-12 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6 text-sm font-medium opacity-80">
                    <p>© 2026 LOVEL DESIGNS. ALL RIGHTS RESERVED.</p>
                    <div className="flex gap-12 uppercase tracking-tighter">
                        <a href="#work">Work</a>
                        <a href="#about">About</a>
                        <a href="#contact">Contact</a>
                    </div>
                    <p>BUILT BY LOVEL</p>
                </footer>
            </div>
        </section>
    );
}
