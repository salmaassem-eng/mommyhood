"use client";
import { motion } from "framer-motion";
import { Link } from "../../i18n/navigation";
import { KhotaMark } from "../brand/khota-mark";

export function Logo({ name }: { name: string; }) {
  return (
    <Link
      href="/"
      aria-label={`${name}`}
      className="inline-flex select-none items-center gap-2 md:gap-2.5"
    >
      <motion.span
        whileHover={{ rotate: -6, scale: 1.06 }}
        transition={{ type: "spring", stiffness: 300, damping: 14 }}
        className="block"
      >
        <KhotaMark className="h-8.5 w-7.75 md:h-11.5 md:w-10.5" />      </motion.span>
      <span className="flex flex-col leading-none">
        <span className="text-[20px] text-[#2B303A] md:text-[26px]">{name}</span>
      </span>
    </Link>
  );
}