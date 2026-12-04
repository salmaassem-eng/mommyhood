"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "../../i18n/navigation";

type Item = { slug: string; label: string };

export function StageMenu({ label, items }: { label: string; items: Item[] }) {
    const [open, setOpen] = useState(false);

    return (
        <div
            className="relative"
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        >
            <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen((o) => !o)}
                className="flex items-center gap-[4px] text-[15px] text-[#2B303A] hover:text-[#E88D67]"
            >
                {label}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M6 9l6 6 6-6" />
                </svg>
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        className="absolute start-0 top-[100%] z-10 pt-[12px]"
                    >
                        <ul className="min-w-[200px] rounded-[20px] border-[1px] border-[#F5ECE6] bg-[#FDF8F5] p-[8px] shadow-[0_12px_32px_rgba(43,48,58,0.10)]">
                            {items.map((i) => (
                                <li key={i.slug}>
                                    <Link
                                        href={`/stages/${i.slug}`}
                                        onClick={() => setOpen(false)}
                                        className="block rounded-[12px] px-[12px] py-[10px] text-[15px] text-[#2B303A] hover:bg-[#F5ECE6]"
                                    >
                                        {i.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}