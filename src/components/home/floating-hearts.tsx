"use client";
import { motion, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";

const HEARTS = [
  { cls: "top-[12%] start-[8%]", size: 28, d: 4 },
  { cls: "top-[60%] start-[4%]", size: 20, d: 5 },
  { cls: "top-[18%] end-[10%]", size: 24, d: 4.5 },
  { cls: "bottom-[14%] end-[6%]", size: 32, d: 5.5 },
  { cls: "bottom-[20%] start-[18%]", size: 16, d: 3.8 },
];

export function FloatingHearts() {
  const reduce = useReducedMotion();
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {HEARTS.map((h, i) => (
        <motion.span
          key={i}
          className={`absolute ${h.cls} text-white/35`}
          animate={reduce ? undefined : { y: [0, -14, 0], rotate: [-6, 6, -6] }}
          transition={{ duration: h.d, repeat: Infinity, ease: "easeInOut" }}
        >
          <Heart size={h.size} fill="currentColor" />
        </motion.span>
      ))}
    </div>
  );
}