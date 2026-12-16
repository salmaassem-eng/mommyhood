"use client";
import { motion, useReducedMotion } from "framer-motion";
import { Bell, Cloud, Moon, Sun } from "lucide-react";
import { MockPanel } from "./mock-panel";

const ICONS = [Sun, Cloud, Moon];

export function MockSleep({
  cardTitle, rows, toast, toastSub,
}: {
  cardTitle: string;
  rows: { label: string; time: string }[];
  toast: string;
  toastSub: string;
}) {
  const reduce = useReducedMotion();
  return (
    <MockPanel>
      <div className="rounded-2xl bg-white p-5 shadow-[0_12px_40px_rgba(43,48,58,0.08)]">
        <p className="text-[14px] font-semibold text-[#2B303A]">{cardTitle}</p>
        <ul className="mt-3.5 space-y-2.5">
          {rows.map((r, i) => {
            const Icon = ICONS[i] ?? Sun;
            return (
              <motion.li
                key={r.label}
                initial={reduce ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.15 + i * 0.15 }}
                className="flex items-center justify-between rounded-2xl bg-[#FDF8F5] px-3.5 py-3"
              >
                <span className="flex items-center gap-2.5 text-[15px] font-medium text-[#2B303A]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7A9E7E]/15 text-[#7A9E7E]">
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  {r.label}
                </span>
                <span className="text-[14px] text-[#6B645C]">{r.time}</span>
              </motion.li>
            );
          })}
        </ul>
      </div>

      <motion.div
        className="absolute -bottom-5 end-4 md:end-7"
        initial={reduce ? false : { opacity: 0, scale: 0.9, y: 12 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 140, damping: 16, delay: 0.8 }}
      >
        <motion.div
          animate={reduce ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          className="flex max-w-70 items-start gap-2.5 rounded-xl bg-[#2B303A] p-3 pe-4 text-white shadow-[0_16px_40px_rgba(43,48,58,0.25)]"
        >
          <motion.span
            animate={reduce ? undefined : { rotate: [0, -14, 14, -10, 10, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2.5 }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E88D67]"
          >
            <Bell size={16} aria-hidden="true" />
          </motion.span>
          <span>
            <span className="block text-[11px] text-white/60">{toastSub}</span>
            <span className="block text-[13px] leading-[1.6]">{toast}</span>
          </span>
        </motion.div>
      </motion.div>
    </MockPanel>
  );
}