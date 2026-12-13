"use client";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Clock, Smartphone } from "lucide-react";
import { Link } from "../../i18n/navigation";
import type { PlayCategory } from "../../data/play";
import { SmartImage } from "../ui/smart-image";
import { IconBubble } from "../ui/icon-bubble";
import { CATEGORY_COLOR, CATEGORY_ORDER, PLAY_ICONS, type PlayIconKey } from "./play-meta";

type Item = { slug: string; category: PlayCategory; icon: PlayIconKey; minutes: number; title: string };

export function ActivityExplorer({
  ageId, items, screen,
}: {
  ageId: string;
  items: Item[];
  screen: { color: string; title: string; tag: string; text: string };
}) {
  const t = useTranslations("Play");
  const reduce = useReducedMotion();
  const [cat, setCat] = useState<"all" | PlayCategory>("all");

  const cats = useMemo(
    () => CATEGORY_ORDER.filter((c) => items.some((i) => i.category === c)),
    [items],
  );
  const visible = cat === "all" ? items : items.filter((i) => i.category === cat);

  return (
    <div>
      {/* الشاشات */}
      <div className="flex items-start gap-[14px] rounded-[16px] p-[18px]" style={{ backgroundColor: `${screen.color}1A` }}>
        <span
          className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-white"
          style={{ backgroundColor: screen.color }}
        >
          <Smartphone size={22} aria-hidden="true" />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-[8px]">
            <h3 className="text-[17px] text-[#2B303A]">{screen.title}</h3>
            <span className="rounded-full px-[10px] py-[3px] text-[12px] text-white" style={{ backgroundColor: screen.color }}>
              {screen.tag}
            </span>
          </div>
          <p className="mt-[4px] text-[14px] leading-[1.8] text-[#2B303A]/80">{screen.text}</p>
        </div>
      </div>

      {/* الأنواع */}
      <div className="mt-[24px] flex flex-wrap gap-[8px]">
        {(["all", ...cats] as const).map((key) => {
          const active = cat === key;
          const color = key === "all" ? "#2B303A" : CATEGORY_COLOR[key];
          const count = key === "all" ? items.length : items.filter((i) => i.category === key).length;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => setCat(key)}
              className="rounded-full border-[1px] px-[16px] py-[8px] text-[14px] transition-colors"
              style={{
                borderColor: color,
                backgroundColor: active ? color : "transparent",
                color: active ? "#FFFFFF" : color,
              }}
            >
              {t(`categories.${key}`)} <span className="opacity-80">{count}</span>
            </button>
          );
        })}
      </div>

      {/* الألعاب */}
      <ul className="mt-[20px] grid grid-cols-2 gap-[16px] md:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {visible.map((it) => {
            const color = CATEGORY_COLOR[it.category];
            const Icon = PLAY_ICONS[it.icon];
            return (
              <motion.li
                key={it.slug}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
              >
                <Link href={`/guides/play/${ageId}/${it.slug}`} className="block">
                  <motion.div
                    whileHover={reduce ? undefined : { y: -6, rotate: -1.5 }}
                    transition={{ type: "spring", stiffness: 300, damping: 18 }}
                    className="overflow-hidden rounded-[16px] bg-white shadow-[0_8px_24px_rgba(43,48,58,0.08)]"
                  >
                    <div className="relative aspect-[4/3]" style={{ backgroundColor: `${color}26` }}>
                      <SmartImage
                        src={`/images/play/${it.slug}.jpg`}
                        alt={it.title}
                        fallback={<IconBubble color={color}><Icon size={34} aria-hidden="true" /></IconBubble>}
                      />
                      <span
                        className="absolute start-[10px] top-[10px] rounded-full px-[10px] py-[4px] text-[12px] text-white"
                        style={{ backgroundColor: color }}
                      >
                        {t(`categories.${it.category}`)}
                      </span>
                      <span className="absolute bottom-[10px] end-[10px] flex items-center gap-[4px] rounded-full bg-white px-[10px] py-[4px] text-[12px] text-[#2B303A]">
                        <Clock size={12} aria-hidden="true" />
                        {t("minutes", { count: it.minutes })}
                      </span>
                    </div>
                    <p className="px-[12px] py-[12px] text-center text-[15px] text-[#2B303A]">{it.title}</p>
                  </motion.div>
                </Link>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}