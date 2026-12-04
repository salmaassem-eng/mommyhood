"use client";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, Users, Check } from "lucide-react";

const ICONS = { heart: Heart, users: Users, check: Check } as const;

export function HeroHighlights({
  items,
}: {
  items: { icon: keyof typeof ICONS; text: string }[];
}) {
  const reduce = useReducedMotion();
  return (
    <div className="mt-[24px] flex flex-wrap justify-center gap-[12px]">
      {items.map((item, i) => {
        const Icon = ICONS[item.icon];
        const isHeart = item.icon === "heart";
        return (
          <motion.div
            key={item.text}
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 140, damping: 18, delay: i * 0.12 }}
            className="flex items-center gap-[10px] rounded-full bg-[#F5ECE6] py-[8px] ps-[8px] pe-[18px]"
          >
            <motion.span
              animate={isHeart && !reduce ? { scale: [1, 1.15, 1] } : undefined}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className={`flex h-[36px] w-[36px] items-center justify-center rounded-full text-white ${
                isHeart ? "bg-[#E88D67] shadow-[0_8px_24px_rgba(232,141,103,0.45)]" : "bg-[#7A9E7E]"
              }`}
            >
              <Icon size={18} fill={isHeart ? "currentColor" : "none"} aria-hidden="true" />
            </motion.span>
            <span className="text-[14px] font-medium text-[#2B303A]">{item.text}</span>
          </motion.div>
        );
      })}
    </div>
  );
}