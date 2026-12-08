"use client";
import { motion, useReducedMotion } from "framer-motion";

/* الألوان. لو عايزة ألوان ملفك الأصلي (تقريبية): #24404F و #B5DBCD و #F4B89E */
const COLORS = { first: "#2B303A", second: "#7A9E7E", third: "#E88D67" };

function FootShape() {
  return (
    <>
      <path d="M-26 -11.5C-28 -28 -10 -34.5 8 -32.8C26 -31 34 -19.7 30 -6.6C27 3.3 20 6.6 22 14.8C24 23 32 27.9 28 36C22 47.6 -2 49.2 -16 41C-30 32.8 -24 8.2 -26 -11.5Z" />
      <ellipse cx="14" cy="-52" rx="11" ry="13" transform="rotate(8 14 -52)" />
      <ellipse cx="-10" cy="-50" rx="7.5" ry="9" transform="rotate(-6 -10 -50)" />
      <ellipse cx="-27" cy="-39" rx="6.5" ry="7.5" transform="rotate(-22 -27 -39)" />
      <ellipse cx="-38" cy="-24" rx="5.5" ry="6.5" transform="rotate(-32 -38 -24)" />
    </>
  );
}

const FEET = [
  { color: COLORS.first, transform: "translate(48 125) rotate(20) scale(0.5)" },
  { color: COLORS.second, transform: "translate(94 95) rotate(14) scale(0.68)" },
  { color: COLORS.third, transform: "translate(146 66) rotate(-10) scale(-0.9 0.9)" },
];

export function KhotaMark({ className, animated = true }: { className?: string; animated?: boolean }) {
  const reduce = useReducedMotion();
  const play = animated && !reduce;

  return (
    <svg viewBox="28 6 158 174" className={className} fill="none" aria-hidden="true">
      {FEET.map((f, i) => (
        <motion.g
          key={i}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          initial={play ? { opacity: 0, scale: 0.4 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.15 + i * 0.28 }}
        >
          <g transform={f.transform} fill={f.color}>
            <FootShape />
          </g>
        </motion.g>
      ))}
    </svg>
  );
}