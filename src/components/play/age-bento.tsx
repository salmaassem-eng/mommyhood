"use client";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Smartphone } from "lucide-react";
import { Link } from "../../i18n/navigation";
import { SmartImage } from "../ui/smart-image";
import { IconBubble } from "../ui/icon-bubble";
import { PLAY_ICONS, type PlayIconKey } from "./play-meta";

export type AgeCard = {
  id: string; href: string; title: string; line: string;
  color: string; icon: PlayIconKey; area: string;
};

export function AgeBento({
  cards, screen,
}: {
  cards: AgeCard[];
  screen: { title: string; source: string; pills: { label: string; color: string }[] };
}) {
  const reduce = useReducedMotion();
  const enter = (i: number) => ({
    initial: reduce ? (false as const) : { opacity: 0, y: 28, scale: 0.96 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, margin: "-40px" },
    transition: { type: "spring" as const, stiffness: 130, damping: 17, delay: (i % 3) * 0.1 },
  });

  return (
    <div>
      {/* الشبكة: كل كرت ياخد مساحة صفه بالظبط */}
      <div className="grid gap-[12px] md:auto-rows-[240px] md:grid-cols-6 lg:auto-rows-[280px]">
        {cards.map((c, i) => {
          const Icon = PLAY_ICONS[c.icon];
          return (
            <motion.div key={c.id} className={c.area} {...enter(i)}>
              <Link
                href={c.href}
                className="group relative block h-full min-h-[240px] overflow-hidden rounded-[20px] md:min-h-0"
                style={{ backgroundColor: `${c.color}33` }}
              >
                <div className="absolute inset-0 transition-transform duration-[700ms] ease-out group-hover:scale-[1.06]">
                  <SmartImage
                    src={`/images/play/${c.id}.jpg`}
                    alt={c.title}
                    fallback={<IconBubble color={c.color}><Icon size={38} aria-hidden="true" /></IconBubble>}
                  />
                </div>
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(43,48,58,0.85),rgba(43,48,58,0.2)_60%,transparent)]" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-[12px] p-[22px]">
                  <div>
                    <h3 className="text-[26px] leading-[1.3] text-white md:text-[30px]">{c.title}</h3>
                    <p className="mt-[2px] text-[14px] text-white/85">{c.line}</p>
                  </div>
                  <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-white text-[#2B303A] transition-transform group-hover:scale-[1.12]">
                    <ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* الموبايل والشاشات: برا الشبكة */}
      <motion.div className="mt-[12px]" {...enter(cards.length)}>
        <div className="flex flex-col gap-[16px] rounded-[20px] bg-[#2B303A] p-[24px] text-white md:flex-row md:items-center md:justify-between md:p-[32px]">
          <div className="flex items-center gap-[14px]">
            <motion.span
              animate={reduce ? undefined : { rotate: [0, -10, 10, -6, 6, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 3 }}
              className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-white/15"
            >
              <Smartphone size={26} aria-hidden="true" />
            </motion.span>
            <div>
              <h3 className="text-[22px]">{screen.title}</h3>
              <p className="text-[12px] text-white/60">{screen.source}</p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-[10px]">
            {screen.pills.map((p) => (
              <li key={p.label} className="flex items-center gap-[8px] rounded-full bg-white/10 px-[16px] py-[8px] text-[14px]">
                <span className="h-[10px] w-[10px] rounded-full" style={{ backgroundColor: p.color }} />
                {p.label}
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </div>
  );
}