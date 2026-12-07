"use client";
import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

export function IconBubble({ children, color }: { children: ReactNode; color: string }) {
  const reduce = useReducedMotion();
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <motion.span
        animate={reduce ? undefined : { y: [0, -8, 0], rotate: [-4, 4, -4] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        className="flex h-[80px] w-[80px] items-center justify-center rounded-full bg-white shadow-[0_8px_24px_rgba(43,48,58,0.12)]"
        style={{ color }}
      >
        {children}
      </motion.span>
    </div>
  );
}