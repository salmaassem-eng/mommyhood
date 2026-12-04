"use client";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, Users, Check } from "lucide-react";

const ICONS = { heart: Heart, users: Users, check: Check } as const;

type Item = { icon: keyof typeof ICONS; text: string };

/* أماكن الشرايح على الشاشات الكبيرة. غيّري الأرقام لو عايزة تقرّبيهم أو تبعّديهم */
const POSITIONS = [
  "top-[12%] start-[3%]",     // فوق عند أقصى اليمين (في العربي)
  "top-[27%] start-[7%]",     // تحتها شوية وأقرب للنص
  "bottom-[14%] end-[4%]",    // تحت عند أقصى الشمال (في العربي)
];

function Chip({ item }: { item: Item }) {
  const Icon = ICONS[item.icon];
  const isHeart = item.icon === "heart";
  const reduce = useReducedMotion();
  return (
    <>
      <motion.span
        animate={isHeart && !reduce ? { scale: [1, 1.15, 1] } : undefined}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        className={`flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full text-white ${
          isHeart ? "bg-[#E88D67] shadow-[0_8px_24px_rgba(232,141,103,0.55)]" : "bg-[#7A9E7E]"
        }`}
      >
        <Icon size={18} fill={isHeart ? "currentColor" : "none"} aria-hidden="true" />
      </motion.span>
      <span className="text-[14px] font-medium text-white">{item.text}</span>
    </>
  );
}

const chipClass =
  "flex items-center gap-[10px] rounded-full border-[1px] border-white/30 bg-white/15 py-[8px] ps-[8px] pe-[18px] backdrop-blur-[12px]";

/* شاشات كبيرة: عايمين على الجنب */
export function HeroFloatingHighlights({ items }: { items: Item[] }) {
  const reduce = useReducedMotion();
  return (
    <div className="pointer-events-none absolute inset-0 z-10 hidden xl:block">
      {items.map((item, i) => (
        <motion.div
          key={item.text}
          initial={reduce ? false : { opacity: 0 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, y: [0, -8, 0] }}
          transition={{
            opacity: { duration: 0.6, delay: 0.5 + i * 0.15 },
            y: { duration: 4 + i, repeat: Infinity, ease: "easeInOut" },
          }}
          className={`absolute ${POSITIONS[i] ?? ""} ${chipClass}`}
        >
          <Chip item={item} />
        </motion.div>
      ))}
    </div>
  );
}

/* شاشات أصغر: صف تحت الزراير */
export function HeroHighlightsRow({ items }: { items: Item[] }) {
  const reduce = useReducedMotion();
  return (
    <div className="mt-[40px] flex flex-wrap justify-center gap-[12px] xl:hidden">
      {items.map((item, i) => (
        <motion.div
          key={item.text}
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 140, damping: 18, delay: 0.5 + i * 0.12 }}
          className={chipClass}
        >
          <Chip item={item} />
        </motion.div>
      ))}
    </div>
  );
}