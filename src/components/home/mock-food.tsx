"use client";
import { motion, useReducedMotion } from "framer-motion";
import { Baby, Check, Info, X } from "lucide-react";
import { MockPanel } from "./mock-panel";

type Tone = "avoid" | "allowed" | "caution";
const TONES = {
  avoid: { color: "#D96B6B", Icon: X },
  allowed: { color: "#7A9E7E", Icon: Check },
  caution: { color: "#E88D67", Icon: Info },
} as const;

export function MockFood({
  ageLabel, items,
}: {
  ageLabel: string;
  items: { name: string; tag: string; tone: Tone }[];
}) {
  const reduce = useReducedMotion();
  return (
    <MockPanel>
      <motion.div
        animate={reduce ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-[14px] start-[20px] z-10 flex items-center gap-[8px] rounded-full bg-[#FDF8F5] px-[14px] py-[8px] text-[13px] font-medium text-[#2B303A] shadow-[0_8px_24px_rgba(43,48,58,0.10)]"
      >
        <Baby size={16} className="text-[#E88D67]" aria-hidden="true" />
        {ageLabel}
      </motion.div>

      <ul className="space-y-[12px] pt-[12px]">
        {items.map((it, i) => {
          const { color, Icon } = TONES[it.tone];
          return (
            <motion.li
              key={it.name}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.2 + i * 0.18 }}
              className="flex items-center justify-between gap-[12px] rounded-[20px] bg-white p-[14px] shadow-[0_8px_24px_rgba(43,48,58,0.06)]"
            >
              <span className="text-[16px] font-semibold text-[#2B303A]">{it.name}</span>
              <span
                className="flex items-center gap-[6px] rounded-full px-[12px] py-[6px] text-[13px] font-medium"
                style={{ color, backgroundColor: `${color}1F` }}
              >
                <Icon size={14} aria-hidden="true" />
                {it.tag}
              </span>
            </motion.li>
          );
        })}
      </ul>
    </MockPanel>
  );
}