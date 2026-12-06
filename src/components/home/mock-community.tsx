"use client";
import { motion, useReducedMotion } from "framer-motion";
import { Check, EyeOff, Heart } from "lucide-react";
import { MockPanel } from "./mock-panel";

export function MockCommunity({
  anon, question, o1, o2, badge, reply,
}: {
  anon: string; question: string; o1: string; o2: string; badge: string; reply: string;
}) {
  const reduce = useReducedMotion();
  const spring = (delay: number) => ({ type: "spring" as const, stiffness: 120, damping: 18, delay });
  const reveal = (delay: number) => ({
    initial: reduce ? (false as const) : { opacity: 0, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: spring(delay),
  });

  return (
    <MockPanel>
      <div className="rounded-[24px] bg-white p-[20px] shadow-[0_12px_40px_rgba(43,48,58,0.08)]">
        <motion.span
          {...reveal(0.1)}
          className="inline-flex items-center gap-[6px] rounded-full bg-[#F5ECE6] px-[10px] py-[4px] text-[12px] text-[#6B645C]"
        >
          <EyeOff size={13} aria-hidden="true" />
          {anon}
        </motion.span>

        <motion.p {...reveal(0.2)} className="mt-[12px] text-[17px] font-semibold leading-[1.6] text-[#2B303A]">
          {question}
        </motion.p>

        <div className="mt-[14px] grid grid-cols-2 gap-[10px]">
          <motion.div
            {...reveal(0.35)}
            className="flex items-center justify-between rounded-[16px] bg-[#7A9E7E]/15 px-[14px] py-[12px] text-[14px] font-medium text-[#2B303A]"
          >
            {o1}
            <motion.span
              initial={reduce ? false : { scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 300, damping: 14, delay: 1.0 }}
              className="flex h-[20px] w-[20px] items-center justify-center rounded-full bg-[#7A9E7E] text-white"
            >
              <Check size={12} aria-hidden="true" />
            </motion.span>
          </motion.div>
          <motion.div
            {...reveal(0.45)}
            className="rounded-[16px] bg-[#FDF8F5] px-[14px] py-[12px] text-[14px] text-[#6B645C]"
          >
            {o2}
          </motion.div>
        </div>

        <motion.div {...reveal(0.6)} className="mt-[16px] flex gap-[10px] border-t-[1px] border-[#F5ECE6] pt-[14px]">
          <span className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-[#E88D67] text-white">
            <Heart size={14} fill="currentColor" aria-hidden="true" />
          </span>
          <div>
            <motion.span
              animate={reduce ? undefined : { y: [0, -3, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
              className="inline-block rounded-full bg-[#7A9E7E]/15 px-[10px] py-[3px] text-[12px] font-semibold text-[#5E8463]"
            >
              {badge}
            </motion.span>
            <p className="mt-[4px] text-[14px] leading-[1.8] text-[#2B303A]/85">{reply}</p>
          </div>
        </motion.div>
      </div>
    </MockPanel>
  );
}