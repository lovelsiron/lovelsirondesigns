"use client";

import { motion } from "framer-motion";
import { PenTool, Laptop, Palette, Zap } from "lucide-react";

const services = [
    {
        title: "Brand Identity",
        description: "Creating unique visual languages that resonate with your audience and define your brand.",
        icon: Palette,
    },
    {
        title: "Web Design",
        description: "Modern, responsive, and high-performance websites built with the latest technologies.",
        icon: Laptop,
    },
    {
        title: "Graphic Design",
        description: "Compelling visuals for digital and print media, from posters to social media assets.",
        icon: PenTool,
    },
    {
        title: "Consultancy",
        description: "Strategic design thinking to help you solve complex problems and reach your goals.",
        icon: Zap,
    },
];

export default function Services() {
    return (
        <section className="py-32 px-6 md:px-12">
            <div className="max-w-7xl mx-auto">
                <div className="mb-20">
                    <h2 className="text-accent uppercase tracking-widest font-bold text-sm mb-4">What I Do</h2>
                    <h3 className="text-4xl md:text-5xl font-black">SERVICES OFFERED</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {services.map((service, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="p-10 border border-white/5 hover:border-accent/40 bg-zinc-900/30 transition-all group"
                        >
                            <service.icon className="text-accent mb-8 group-hover:scale-110 transition-transform" size={32} />
                            <h4 className="text-xl font-bold mb-4">{service.title}</h4>
                            <p className="text-white/40 leading-relaxed text-sm">
                                {service.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
