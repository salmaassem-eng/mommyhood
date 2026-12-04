"use client";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "../../i18n/navigation";

const BABY = [
  "M29 28C29 20 22 16 15 19C8 22 7 31 10 38C12 43 17 45 23 44C27 43.5 29.5 41.5 30 40",
  "M29 28C29.5 30 31.5 31.5 30.8 33C30.4 34 29.6 34 29.9 35C30.1 36.5 31 37 30.4 38.5C30 40 29 41 27 42.5",
  "M17.5 31C15.5 30 14 32.5 15.5 35C16.5 36.5 18.5 35.5 18.5 34",
  "M19 18.5C18 15.5 21 14 22.5 16",
];
const MOM = [
  "M46 9C37 9 31 17 32.5 26C33 29 34.5 31 34 33C33.7 34.2 32.5 34.5 32.6 35.5C32.7 36.5 33.6 37 33.1 38C32.8 40 35 41.5 36 43C38 46 40 49 41 57",
  "M46 9C56 10 61 22 57.5 34C55.5 41 51 45 50 53",
  "M45 15C52 17 55 26 52.5 35",
];
const HEART =
  "M54 12.5C54 12.5 49.5 9.5 49.5 6.8C49.5 5.2 50.7 4.2 52 4.2C53 4.2 53.7 4.8 54 5.5C54.3 4.8 55 4.2 56 4.2C57.3 4.2 58.5 5.2 58.5 6.8C58.5 9.5 54 12.5 54 12.5Z";

export function Logo({ name, tagline }: { name: string; tagline: string }) {
  const reduce = useReducedMotion();

  const line = (d: string, delay: number) => (
    <motion.path
      key={d}
      d={d}
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={reduce ? { duration: 0 } : { duration: 0.9, delay, ease: "easeInOut" }}
    />
  );

  return (
    <Link href="/" aria-label={name} className="inline-flex select-none items-center gap-[12px]">
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="flex h-[48px] w-[48px] items-center justify-center rounded-[16px] bg-[#F5ECE6]"
      >
        <svg width="40" height="40" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <g stroke="#2B303A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {BABY.map((d) => line(d, 0))}
            {MOM.map((d) => line(d, 0.5))}
          </g>
          <motion.path
            d={HEART}
            fill="#E88D67"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={
              reduce ? { duration: 0 } : { delay: 1.2, type: "spring", stiffness: 260, damping: 14 }
            }
          />
        </svg>
      </motion.div>

      <span className="flex flex-col">
        <span className="flex items-baseline gap-[6px]">
          <span className="text-[22px] font-extrabold leading-[1.2] text-[#2B303A]">{name}</span>
          <span className="h-[6px] w-[6px] rounded-full bg-[#E88D67]" />
        </span>
        <span className="mt-[2px] hidden text-[11px] font-medium text-[#6B645C] sm:block">
          {tagline}
        </span>
      </span>
    </Link>
  );
}