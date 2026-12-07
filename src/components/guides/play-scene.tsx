"use client";
import { motion, useReducedMotion } from "framer-motion";

export function PlayScene({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const loop = (animate: Record<string, number[]>, duration: number, delay = 0) =>
    reduce
      ? {}
      : { animate, transition: { duration, repeat: Infinity, ease: "easeInOut" as const, delay } };
  const box = { transformBox: "fill-box" as const };

  return (
    <svg viewBox="0 0 600 360" className={className} fill="none" aria-hidden="true">
      <ellipse cx="300" cy="322" rx="230" ry="24" fill="#EBDDD2" />

      {/* سحاب وشمس */}
      <motion.g fill="#FFFFFF" {...loop({ x: [0, 18, 0] }, 9)}>
        <ellipse cx="110" cy="70" rx="42" ry="16" /><ellipse cx="136" cy="60" rx="26" ry="16" />
      </motion.g>
      <motion.g fill="#FFFFFF" {...loop({ x: [0, -16, 0] }, 11, 1)}>
        <ellipse cx="470" cy="56" rx="40" ry="14" /><ellipse cx="494" cy="48" rx="24" ry="14" />
      </motion.g>
      <motion.circle cx="545" cy="120" r="22" fill="#F2C14E" style={box} {...loop({ scale: [1, 1.12, 1] }, 3.5)} />

      {/* الطفل */}
      <motion.g {...loop({ y: [0, -6, 0] }, 2.6)}>
        <ellipse cx="212" cy="304" rx="24" ry="13" fill="#F3C6A5" transform="rotate(-12 212 304)" />
        <ellipse cx="268" cy="304" rx="24" ry="13" fill="#F3C6A5" transform="rotate(12 268 304)" />
        <rect x="198" y="206" width="84" height="94" rx="38" fill="#7A9E7E" />

        <motion.g style={{ ...box, transformOrigin: "90% 90%" }} {...loop({ rotate: [0, -16, 0] }, 1.8)}>
          <path d="M208 228 L172 192" stroke="#F3C6A5" strokeWidth="17" strokeLinecap="round" />
          <circle cx="170" cy="190" r="10" fill="#F3C6A5" />
        </motion.g>
        <motion.g style={{ ...box, transformOrigin: "10% 90%" }} {...loop({ rotate: [0, 14, 0] }, 2.2, 0.4)}>
          <path d="M274 228 L318 200" stroke="#F3C6A5" strokeWidth="17" strokeLinecap="round" />
          <circle cx="320" cy="198" r="10" fill="#F3C6A5" />
        </motion.g>

        <motion.g style={{ ...box, transformOrigin: "50% 100%" }} {...loop({ rotate: [-3, 3, -3] }, 3)}>
          <circle cx="192" cy="168" r="9" fill="#F3C6A5" />
          <circle cx="288" cy="168" r="9" fill="#F3C6A5" />
          <circle cx="240" cy="165" r="48" fill="#F3C6A5" />
          <path d="M232 120C224 104 248 98 247 114" stroke="#6B4A3A" strokeWidth="5" strokeLinecap="round" />
          <circle cx="222" cy="166" r="5" fill="#2B303A" />
          <circle cx="258" cy="166" r="5" fill="#2B303A" />
          <circle cx="212" cy="182" r="8" fill="#E88D67" opacity="0.35" />
          <circle cx="268" cy="182" r="8" fill="#E88D67" opacity="0.35" />
          <path d="M227 184Q240 199 253 184" stroke="#2B303A" strokeWidth="4" strokeLinecap="round" />
        </motion.g>
      </motion.g>

      {/* المكعبات */}
      <rect x="350" y="258" width="66" height="62" rx="12" fill="#E88D67" />
      <circle cx="383" cy="289" r="12" fill="#FFFFFF" />
      <motion.g style={{ ...box, transformOrigin: "50% 100%" }} {...loop({ rotate: [-2, 2, -2] }, 2.4)}>
        <rect x="358" y="200" width="60" height="56" rx="12" fill="#7A9E7E" />
        <path d="M388 214L404 242H372Z" fill="#FFFFFF" />
      </motion.g>
      <motion.g style={{ ...box, transformOrigin: "50% 100%" }} {...loop({ rotate: [-6, 6, -6], y: [0, -3, 0] }, 2, 0.3)}>
        <rect x="366" y="150" width="48" height="48" rx="10" fill="#F2C14E" />
        <path d="M390 160l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#FFFFFF" />
      </motion.g>

      {/* الكورة */}
      <motion.ellipse cx="486" cy="318" rx="24" ry="6" fill="#2B303A" opacity="0.08" style={box} {...loop({ scaleX: [1, 0.7, 1] }, 1.4)} />
      <motion.g {...loop({ y: [0, -54, 0] }, 1.4)}>
        <circle cx="486" cy="288" r="26" fill="#D96B6B" />
        <path d="M462 284Q486 268 510 284" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        <path d="M464 300Q486 312 508 300" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
      </motion.g>

      {/* نجمة وقلب */}
      <motion.path
        d="M70 150l5 11 12 2-9 8 3 12-11-6-11 6 3-12-9-8 12-2z" fill="#F2C14E"
        style={box} {...loop({ scale: [1, 1.25, 1], opacity: [1, 0.6, 1] }, 2.2)}
      />
      <motion.path
        d="M528 218c0 0-9-6-9-11 0-3 2-5 5-5 2 0 3 1 4 3 1-2 2-3 4-3 3 0 5 2 5 5 0 5-9 11-9 11z" fill="#E88D67"
        {...loop({ y: [0, -10, 0] }, 3)}
      />
    </svg>
  );
}