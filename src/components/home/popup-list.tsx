"use client";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, MessageCircle } from "lucide-react";
import { Link } from "../../i18n/navigation";

export function PopupList({ items }: { items: { id: string; text: string; count: number }[] }) {
  const t = useTranslations("Trending");
  const reduce = useReducedMotion();

  return (
    <ul className="mx-auto flex max-w-[620px] flex-col gap-[20px]">
      {items.map((it, i) => (
        <motion.li
          key={it.id}
          initial={reduce ? false : { opacity: 0, scale: 0.85, y: 24 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ type: "spring", stiffness: 180, damping: 15, delay: i * 0.15 }}
          className={i % 2 === 0 ? "md:me-[56px]" : "md:ms-[56px]"}
        >
          <motion.div
            animate={reduce ? undefined : { y: [0, -6, 0] }}
            transition={{ duration: 4 + i * 0.7, repeat: Infinity, ease: "easeInOut" }}
          >
            <Link
              href={`/community#post-${it.id}`}
              className="block rounded-[24px] bg-white p-[18px] shadow-[0_12px_32px_rgba(43,48,58,0.10)] transition-transform hover:scale-[1.02]"
            >
              <div className="flex items-start gap-[12px]">
                <span className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full bg-[#E88D67] text-white">
                  <Heart size={16} fill="currentColor" aria-hidden="true" />
                </span>
                <p className="text-[17px] font-semibold leading-[1.7] text-[#2B303A]">{it.text}</p>
              </div>
              <div className="mt-[12px] flex items-center gap-[16px] ps-[48px] text-[13px] text-[#6B645C]">
                <span className="flex items-center gap-[6px]">
                  <MessageCircle size={14} aria-hidden="true" />
                  {t("comments", { count: it.count })}
                </span>
                <Heart size={14} aria-hidden="true" />
              </div>
            </Link>
          </motion.div>
        </motion.li>
      ))}
    </ul>
  );
}