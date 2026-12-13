"use client";
import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "../../i18n/navigation";

type L = { href: string; label: string };

export function MobileMenu({
  menuLabel, links, stagesLabel, stages, extra,
}: {
  menuLabel: string;
  links: L[];
  stagesLabel: string;
  stages: { slug: string; label: string }[];
  extra: ReactNode; // اللغة وتسجيل الدخول
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const item = "block rounded-[12px] px-[12px] py-[12px] text-[16px] text-[#2B303A] hover:bg-[#F5ECE6]";

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label={menuLabel}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-[44px] w-[44px] items-center justify-center rounded-full border-[1px] border-[#E88D67] text-[#2B303A]"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            className="absolute inset-x-0 top-[100%] max-h-[calc(100svh-72px)] overflow-y-auto border-b-[1px] border-[#F5ECE6] bg-[#FDF8F5] px-[20px] py-[12px] shadow-[0_12px_32px_rgba(43,48,58,0.10)]"
          >
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={close} className={item}>{l.label}</Link>
            ))}
            <p className="mt-[8px] px-[12px] text-[13px] text-[#6B645C]">{stagesLabel}</p>
            {stages.map((s) => (
              <Link key={s.slug} href={`/stages/${s.slug}`} onClick={close} className={item}>{s.label}</Link>
            ))}
            <div className="mt-[12px] flex flex-wrap items-center gap-[12px] border-t-[1px] border-[#F5ECE6] pt-[14px]">
              {extra}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}