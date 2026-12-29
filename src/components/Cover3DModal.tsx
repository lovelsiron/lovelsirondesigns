"use client";

import { useRef } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { X } from "lucide-react";
import { VinylRecord } from "@/data/records";

interface Cover3DModalProps {
  record: VinylRecord | null;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Interactive 3D album sleeve lightbox: gently tilts left/right (and subtly up/down)
 * with a soft moving sleeve sheen so it feels like inspecting a physical vinyl jacket.
 */
export default function Cover3DModal({
  record,
  isOpen,
  onClose,
}: Cover3DModalProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  // Normalized pointer coordinates (-0.5 .. 0.5)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 170, damping: 22, mass: 0.7 });
  const springY = useSpring(rawY, { stiffness: 170, damping: 22, mass: 0.7 });

  // Gentle, restrained 3D inspection angle (mainly left/right, very subtle vertical)
  const rotateY = useTransform(springX, [-0.5, 0.5], [-16, 16]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [6, -6]);

  // Subtle moving sleeve gloss & soft opposite shadow
  const sheenX = useTransform(springX, [-0.5, 0.5], [15, 85]);
  const sheenY = useTransform(springY, [-0.5, 0.5], [20, 80]);
  const sheenBg = useMotionTemplate`radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 36%, transparent 70%)`;

  const shadowX = useTransform(springX, [-0.5, 0.5], [24, -24]);
  const shadowY = useTransform(springY, [-0.5, 0.5], [28, 12]);
  const boxShadow = useMotionTemplate`${shadowX}px ${shadowY}px 56px -12px rgba(0, 0, 0, 0.75)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(Math.max(-0.5, Math.min(0.5, nx)));
    rawY.set(Math.max(-0.5, Math.min(0.5, ny)));
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <AnimatePresence>
      {isOpen && record && (
        <motion.div
          key="cover-lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-black/82 backdrop-blur-sm flex items-center justify-center p-6 cursor-zoom-out"
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{ perspective: 1100 }}
            className="relative w-full max-w-[min(86vw,540px)] cursor-default"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close album cover preview"
              className="absolute -top-11 right-0 h-9 w-9 rounded-full bg-white/15 hover:bg-[#E4062F] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={18} strokeWidth={2.4} />
            </button>

            <motion.div
              ref={cardRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              style={{
                rotateX,
                rotateY,
                boxShadow,
                transformStyle: "preserve-3d",
              }}
              className="relative w-full aspect-square overflow-hidden rounded-[12px] border border-white/15 bg-[#161616] select-none touch-none"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={record.cover}
                alt={record.title}
                className="w-full h-full object-cover pointer-events-none"
                draggable={false}
              />

              {/* Subtle glossy sleeve light reflection tracking tilt */}
              <motion.div
                aria-hidden="true"
                style={{ backgroundImage: sheenBg }}
                className="pointer-events-none absolute inset-0 mix-blend-screen"
              />

              {/* Crisp subtle vinyl-jacket edge highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[12px] ring-1 ring-inset ring-white/15"
              />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
