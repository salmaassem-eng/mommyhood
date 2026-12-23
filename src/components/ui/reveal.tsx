"use client";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function Reveal({
  children, delay = 0, y = 24, inView = false, className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  inView?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  /* We start at opacity 0.6, not 0: Chrome doesn't paint opacity-0 content, so it can't
     count it as LCP until JavaScript has loaded and the animation has started. */
  const props = {
    className,
    initial: reduce ? (false as const) : { opacity: 0.6, y },
    transition: { type: "spring" as const, stiffness: 120, damping: 20, delay },
  };
  return inView ? (
    <motion.div {...props} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }}>
      {children}
    </motion.div>
  ) : (
    <motion.div {...props} animate={{ opacity: 1, y: 0 }}>
      {children}
    </motion.div>
  );
}