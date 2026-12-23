"use client";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Smartphone } from "lucide-react";
import { Link } from "../../i18n/navigation";
import { SmartImage } from "../ui/smart-image";
import { IconBubble } from "../ui/icon-bubble";
import { PLAY_ICONS, type PlayIconKey } from "./play-meta";

export type AgeCard = {
  id: string;
  href: string;
  title: string;
  line: string;
  color: string;
  icon: PlayIconKey;
  area: string;
};

export function AgeBento({
  cards,
  screen,
}: {
  cards: AgeCard[];
  screen: {
    title: string;
    source: string;
    pills: { label: string; color: string }[];
  };
}) {
  const reduce = useReducedMotion();
  const enter = (i: number) => ({
    initial: reduce ? (false as const) : { opacity: 0.6, y: 20, scale: 0.97 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, margin: "-40px" },
    transition: {
      type: "spring" as const,
      stiffness: 130,
      damping: 17,
      delay: (i % 3) * 0.1,
    },
  });

  return (
    <div>
      {/* الشبكة: كل كرت ياخد مساحة صفه بالظبط */}
      <div className="grid gap-3 md:auto-rows-60 md:grid-cols-6 lg:auto-rows-70">
        {cards.map((c, i) => {
          const Icon = PLAY_ICONS[c.icon];
          return (
            <motion.div key={c.id} className={c.area} {...enter(i)}>
              <Link
                href={c.href}
                className="group relative block h-full min-h-60 overflow-hidden rounded-[20px] md:min-h-0"
                style={{ backgroundColor: `${c.color}33` }}
              >
                <div className="absolute inset-0 transition-transform duration-[700ms] ease-out group-hover:scale-[1.06]">
                  <SmartImage
                    priority={i < 2}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    src={`/images/play/${c.id}.jpg`}
                    alt={c.title}
                    fallback={
                      <IconBubble color={c.color}>
                        <Icon size={38} aria-hidden="true" />
                      </IconBubble>
                    }
                  />
                </div>
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(43,48,58,0.85),rgba(43,48,58,0.2)_60%,transparent)]" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5.5">
                  <div>
                    <h3 className="text-[26px] leading-[1.3] text-white md:text-[30px]">
                      {c.title}
                    </h3>
                    <p className="mt-0.5 text-[14px] text-white/85">{c.line}</p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#2B303A] transition-transform group-hover:scale-[1.12]">
                    <ArrowRight
                      size={18}
                      className="rtl:rotate-180"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* الموبايل والشاشات: برا الشبكة */}
      <motion.div className="mt-3" {...enter(cards.length)}>
        <div className="flex flex-col gap-4 rounded-[20px] bg-[#2B303A] p-6 text-white md:flex-row md:items-center md:justify-between md:p-8">
          <div className="flex items-center gap-3.5">
            <motion.span
              animate={reduce ? undefined : { rotate: [0, -10, 10, -6, 6, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 3 }}
              className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-white/15"
            >
              <Smartphone size={26} aria-hidden="true" />
            </motion.span>
            <div>
              <h3 className="text-[22px]">{screen.title}</h3>
              <p className="text-[12px] text-white/60">{screen.source}</p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-2.5">
            {screen.pills.map((p) => (
              <li
                key={p.label}
                className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[14px]"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: p.color }}
                />
                {p.label}
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </div>
  );
}
