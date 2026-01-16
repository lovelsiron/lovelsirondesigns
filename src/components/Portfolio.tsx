"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const projects = [
    {
        title: "Brand Identity - Aurum & Co",
        category: "Branding",
        image: "/images/branding.png",
        size: "large",
    },
    {
        title: "Medical Platform UI/UX",
        category: "Web Design",
        image: "/images/web-design.png",
        size: "small",
    },
    {
        title: "Apex Geometrics",
        category: "Logo Design",
        image: "/images/logo.png",
        size: "small",
    },
    {
        title: "Abstract Form Lab",
        category: "Graphics",
        image: "/images/graphics.png",
        size: "large",
    },
];

export default function Portfolio() {
    return (
        <section id="work" className="py-32 px-6 md:px-12 bg-[#141414]">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-end mb-16">
                    <div>
                        <h2 className="text-accent uppercase tracking-widest font-bold text-sm mb-4">Selected Work</h2>
                        <h3 className="text-4xl md:text-6xl font-black">PORTFOLIO</h3>
                    </div>
                    <div className="hidden md:block h-[1px] flex-grow bg-white/10 mx-12 mb-4" />
                    <p className="text-white/40 max-w-xs text-right hidden md:block">
                        A curated selection of my latest projects in design and digital art.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {projects.map((project, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className={`group relative overflow-hidden cursor-pointer ${project.size === "large" ? "md:row-span-1" : ""
                                }`}
                        >
                            <div className="aspect-[4/5] md:aspect-[16/10] overflow-hidden bg-zinc-900">
                                <Image
                                    src={project.image}
                                    alt={project.title}
                                    fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                            </div>
                            <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-black/80 to-transparent translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                                <span className="text-accent text-xs font-bold tracking-widest uppercase mb-2 block">{project.category}</span>
                                <h4 className="text-2xl font-bold">{project.title}</h4>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
