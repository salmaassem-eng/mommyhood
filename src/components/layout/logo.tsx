"use client";
import { motion } from "framer-motion";
import { Link } from "../../i18n/navigation";
import { KhotaMark } from "../brand/khota-mark";

export function Logo({ name }: { name: string;}) {
  return (
    <Link
      href="/"
      aria-label={`${name}`}
      className="inline-flex select-none items-center gap-[10px]"
    >
      <motion.span
        whileHover={{ rotate: -6, scale: 1.06 }}
        transition={{ type: "spring", stiffness: 300, damping: 14 }}
        className="block"
      >
        <KhotaMark className="h-[46px] w-[42px]" />
      </motion.span>
      <span className="flex flex-col leading-none">
        <span className="text-[32px] text-[#2B303A]">{name}</span>
      </span>
    </Link>
  );
}