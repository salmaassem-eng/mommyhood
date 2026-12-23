"use client";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search, ShieldAlert } from "lucide-react";
import { Link } from "../../i18n/navigation";
import type { FoodIcon, FoodStatus } from "../../data/foods";
import { SmartImage } from "../ui/smart-image";
import { IconBubble } from "../ui/icon-bubble";
import { ICONS, STATUS } from "./food-meta";

type Item = {
  slug: string;
  icon: FoodIcon;
  name: string;
  choking: boolean;
  byBand: Record<string, { status: FoodStatus } | null>;
};
type Band = { id: string; label: string; texture: string };
type Filter = "all" | FoodStatus;

export function FoodExplorer({
  items,
  bands,
}: {
  items: Item[];
  bands: Band[];
}) {
  const t = useTranslations("Food");
  const reduce = useReducedMotion();
  const [band, setBand] = useState(bands[0].id);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const forBand = useMemo(
    () =>
      items
        .flatMap((it) => {
          const r = it.byBand[band];
          return r ? [{ ...it, status: r.status }] : [];
        })
        .sort((a, b) => STATUS[a.status].order - STATUS[b.status].order),
    [items, band],
  );

  const counts = {
    all: forBand.length,
    allowed: forBand.filter((f) => f.status === "allowed").length,
    caution: forBand.filter((f) => f.status === "caution").length,
    avoid: forBand.filter((f) => f.status === "avoid").length,
  };

  const q = query.trim().toLowerCase();
  const visible = forBand.filter(
    (f) =>
      (filter === "all" || f.status === filter) &&
      (!q || f.name.toLowerCase().includes(q)),
  );
  const current = bands.find((b) => b.id === band) ?? bands[0];
  const filters: Filter[] = ["all", "allowed", "caution", "avoid"];

  return (
    <div>
      {/* اختيار السن */}
      <div className="inline-flex max-w-full flex-wrap gap-1 rounded-full bg-[#F5ECE6] p-1">
        {bands.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={band === b.id}
            onClick={() => setBand(b.id)}
            className="relative rounded-full px-4.5 py-2.5 text-[15px]"
          >
            {band === b.id && (
              <motion.span
                layoutId="band-pill"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                className="absolute inset-0 rounded-full bg-[#2B303A]"
              />
            )}
            <span
              className={`relative ${band === b.id ? "text-white" : "text-[#6B645C]"}`}
            >
              {b.label}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-2.5 min-h-6.5">
        <AnimatePresence mode="wait">
          <motion.p
            key={band}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="text-[15px] text-[#6B645C]"
          >
            {current.texture}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* الفلاتر والبحث */}
      <div className="mt-5 flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map((key) => {
            const active = filter === key;
            const color = key === "all" ? "#2B303A" : STATUS[key].color;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(key)}
                className="rounded-full border px-4 py-2 text-[14px] transition-colors"
                style={{
                  borderColor: color,
                  backgroundColor: active ? color : "transparent",
                  color: active ? "#FFFFFF" : color,
                }}
              >
                {t(key)} <span className="opacity-80">{counts[key]}</span>
              </button>
            );
          })}
        </div>
        <label className="relative block md:w-65">
          <Search
            size={16}
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-[#6B645C]"
            aria-hidden="true"
          />
          <input
            dir="auto"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full rounded-full border border-[#F5ECE6] bg-white py-2.5 ps-10 pe-4 text-[14px] text-[#2B303A] outline-none focus:border-[#E88D67]"
          />
        </label>
      </div>

      {/* الكروت */}
      {visible.length === 0 ? (
        <p className="mt-5 rounded-2xl bg-[#F5ECE6] p-7 text-center text-[15px] text-[#6B645C]">
          {t("empty")}
        </p>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {visible.map((f, i) => {
              const { color, Icon: StatusIcon } = STATUS[f.status];
              const Glyph = ICONS[f.icon];
              return (
                <motion.li
                  key={f.slug}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0.6, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 260, damping: 26 }}
                >
                  <Link href={`/guides/food/${f.slug}`} className="block">
                    <motion.div
                      whileHover={reduce ? undefined : { y: -6, rotate: -1.5 }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 18,
                      }}
                      className="overflow-hidden rounded-2xl bg-white shadow-[0_8px_24px_rgba(43,48,58,0.08)]"
                    >
                      <div
                        className="relative aspect-4/3"
                        style={{ backgroundColor: `${color}1F` }}
                      >
                        <SmartImage
                          priority={i < 4}
                          src={`/images/foods/${f.slug}.jpg`}
                          alt={f.name}
                          fallback={
                            <IconBubble color={color}>
                              <Glyph size={34} aria-hidden="true" />
                            </IconBubble>
                          }
                        />
                        <span
                          className="absolute start-2.5 top-2.5 flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] text-white"
                          style={{ backgroundColor: color }}
                        >
                          <StatusIcon size={12} aria-hidden="true" />
                          {t(f.status)}
                        </span>
                        {f.choking && (
                          <span
                            title={t("choking")}
                            className="absolute end-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#D96B6B]"
                          >
                            <ShieldAlert size={15} aria-label={t("choking")} />
                          </span>
                        )}
                      </div>
                      <p className="px-3 py-3 text-center text-[14px] text-[#2B303A]">
                        {f.name}
                      </p>
                    </motion.div>
                  </Link>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
