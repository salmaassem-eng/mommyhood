"use client";
import { motion, useReducedMotion } from "framer-motion";

const SHAPES = [
  { cls: "top-[8%] start-[5%]", kind: "star", color: "#F2C14E", size: 24, d: 4 },
  { cls: "top-[42%] end-[4%]", kind: "dot", color: "#E88D67", size: 14, d: 5 },
  { cls: "bottom-[12%] start-[12%]", kind: "dot", color: "#7A9E7E", size: 18, d: 4.5 },
  { cls: "top-[16%] end-[20%]", kind: "star", color: "#E88D67", size: 18, d: 3.8 },
  { cls: "bottom-[16%] end-[14%]", kind: "dot", color: "#F2C14E", size: 12, d: 5.2 },
];

export function FloatingShapes() {
  const reduce = useReducedMotion();
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {SHAPES.map((s, i) => (
        <motion.span
          key={i}
          className={`absolute ${s.cls}`}
          animate={reduce ? undefined : { y: [0, -12, 0], rotate: [-8, 8, -8] }}
          transition={{ duration: s.d, repeat: Infinity, ease: "easeInOut" }}
        >
          {s.kind === "star" ? (
            <svg width={s.size} height={s.size} viewBox="0 0 24 24" fill={s.color}>
              <path d="M12 2l3 7 7 .8-5.3 4.7 1.6 7.2L12 18l-6.3 3.7 1.6-7.2L2 9.8 9 9z" />
            </svg>
          ) : (
            <span className="block rounded-full" style={{ width: s.size, height: s.size, backgroundColor: s.color }} />
          )}
        </motion.span>
      ))}
    </div>
  );
}