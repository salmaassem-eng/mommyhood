"use client";
import { motion, useReducedMotion } from "framer-motion";
import { Apple, ArrowRight, HeartPulse, Milk, Moon, Puzzle, Smile } from "lucide-react";
import { Link } from "../../i18n/navigation";
import { SmartImage } from "../ui/smart-image";

const ICONS = {
  food: Apple, play: Puzzle, sleep: Moon, weaning: Milk, firstAid: HeartPulse, teething: Smile,
} as const;

export type Tile = {
  key: keyof typeof ICONS;
  href: string;
  live: boolean;
  color: string;
  title: string;
  line: string;
};

export function GuideTiles({
  tiles, soon, gridClass = "grid-cols-2 gap-[16px] md:grid-cols-3 md:gap-[24px]", priorityCount = 0,
}: { tiles: Tile[]; soon: string; gridClass?: string; priorityCount?: number }) {
  const reduce = useReducedMotion();

  return (
    <ul className={`grid ${gridClass}`}>
      {tiles.map((tl, i) => {
        const Icon = ICONS[tl.key];
        const card = (
          <motion.div
            whileHover={tl.live && !reduce ? { y: -6 } : undefined}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="flex h-full flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_12px_32px_rgba(43,48,58,0.10)]"
          >
            <div className="relative aspect-[4/3] shrink-0" style={{ backgroundColor: `${tl.color}26` }}>
              <SmartImage
                src={`/images/guides/${tl.key}.jpg`}
                alt={tl.title}
                priority={i < priorityCount}
                sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
                fallback={
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.span
                      animate={reduce ? undefined : { y: [0, -8, 0], rotate: [-4, 4, -4] }}
                      transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: "easeInOut" }}
                      className="flex h-[88px] w-[88px] items-center justify-center rounded-full bg-white shadow-[0_8px_24px_rgba(43,48,58,0.12)]"
                      style={{ color: tl.color }}
                    >
                      <Icon size={42} aria-hidden="true" />
                    </motion.span>
                  </div>
                }
              />
              {!tl.live && (
                <span className="absolute end-[12px] top-[12px] rounded-full bg-[#2B303A] px-[12px] py-[4px] text-[12px] text-white">
                  {soon}
                </span>
              )}
            </div>

            {/* النص بياخد باقي ارتفاع الكارت، فكل الكروت في الصف بنفس الطول */}
            <div className="flex flex-1 items-center justify-between gap-[8px] p-[16px]">
              <div className="min-w-0">
                <h3 className="text-[20px] text-[#2B303A]">{tl.title}</h3>
                <p className="line-clamp-2 text-[13px] leading-[1.6] text-[#6B645C]">{tl.line}</p>
              </div>
              {tl.live && (
                <span
                  className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: tl.color }}
                >
                  <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
                </span>
              )}
            </div>
          </motion.div>
        );

        return (
          <motion.li
            key={tl.key}
            className="h-full"
            initial={reduce ? false : { opacity: 0.6, y: 20, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ type: "spring", stiffness: 140, damping: 16, delay: (i % 3) * 0.1 }}
          >
            {tl.live ? (
              <Link href={tl.href} className="block h-full">{card}</Link>
            ) : (
              <div className="h-full">{card}</div>
            )}
          </motion.li>
        );
      })}
    </ul>
  );
}