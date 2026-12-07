"use client";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Apple, Ban, Beef, Candy, Carrot, Check, ChevronDown, Cherry, Cookie, Droplets,
  Egg, Fish, Info, Milk, Nut, Search, ShieldAlert, Wheat, X,
} from "lucide-react";
import type { FoodIcon, FoodStatus } from "@/data/foods";

const ICONS: Record<FoodIcon, typeof Apple> = {
  apple: Apple, carrot: Carrot, beef: Beef, milk: Milk, wheat: Wheat, fish: Fish,
  egg: Egg, nut: Nut, cookie: Cookie, cherry: Cherry, droplets: Droplets, candy: Candy, ban: Ban,
};

const STATUS = {
  allowed: { color: "#7A9E7E", Icon: Check, order: 0 },
  caution: { color: "#E88D67", Icon: Info, order: 1 },
  avoid: { color: "#D96B6B", Icon: X, order: 2 },
} as const;

type Item = {
  slug: string;
  icon: FoodIcon;
  name: string;
  prep: string;
  choking: boolean;
  byBand: Record<string, { status: FoodStatus; reason: string } | null>;
};
type Band = { id: string; label: string; texture: string };
type Filter = "all" | FoodStatus;

export function FoodExplorer({ items, bands }: { items: Item[]; bands: Band[] }) {
  const t = useTranslations("Food");
  const reduce = useReducedMotion();
  const [band, setBand] = useState(bands[0].id);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const forBand = useMemo(
    () =>
      items
        .flatMap((it) => {
          const r = it.byBand[band];
          return r ? [{ ...it, status: r.status, reason: r.reason }] : [];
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
    (f) => (filter === "all" || f.status === filter) && (!q || f.name.toLowerCase().includes(q)),
  );
  const current = bands.find((b) => b.id === band) ?? bands[0];
  const filters: Filter[] = ["all", "allowed", "caution", "avoid"];

  return (
    <div>
      {/* تنبيه الاختناق */}
      <div className="flex items-start gap-[12px] rounded-[20px] bg-[#D96B6B]/10 p-[16px] text-[#2B303A]">
        <ShieldAlert size={22} className="mt-[2px] shrink-0 text-[#D96B6B]" aria-hidden="true" />
        <p className="text-[14px] leading-[1.8]">{t("chokingBanner")}</p>
      </div>

      {/* اختيار السن */}
      <p className="mt-[28px] text-[14px] font-semibold text-[#2B303A]">{t("ageLabel")}</p>
      <div className="mt-[10px] inline-flex max-w-full flex-wrap gap-[4px] rounded-full bg-[#F5ECE6] p-[4px]">
        {bands.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={band === b.id}
            onClick={() => { setBand(b.id); setOpen(null); }}
            className="relative rounded-full px-[18px] py-[10px] text-[14px] font-semibold"
          >
            {band === b.id && (
              <motion.span
                layoutId="band-pill"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                className="absolute inset-0 rounded-full bg-[#2B303A]"
              />
            )}
            <span className={`relative ${band === b.id ? "text-white" : "text-[#6B645C]"}`}>{b.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-[12px] min-h-[28px]">
        <AnimatePresence mode="wait">
          <motion.p
            key={band}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="text-[15px] leading-[1.8] text-[#6B645C]"
          >
            {current.texture}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* البحث والفلاتر */}
      <div className="mt-[24px] flex flex-col gap-[14px] md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-[8px]">
          {filters.map((key) => {
            const active = filter === key;
            const color = key === "all" ? "#2B303A" : STATUS[key].color;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(key)}
                className="rounded-full border-[1px] px-[16px] py-[8px] text-[14px] font-medium transition-colors"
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

        <label className="relative block md:w-[260px]">
          <Search size={16} className="pointer-events-none absolute start-[14px] top-1/2 -translate-y-1/2 text-[#6B645C]" aria-hidden="true" />
          <input
            dir="auto"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full rounded-full border-[1px] border-[#F5ECE6] bg-white py-[10px] ps-[40px] pe-[16px] text-[14px] text-[#2B303A] outline-none focus:border-[#E88D67]"
          />
        </label>
      </div>

      <p className="mt-[14px] text-[13px] text-[#6B645C]" aria-live="polite">
        {t("count", { count: visible.length })}
      </p>

      {/* الكروت */}
      {visible.length === 0 ? (
        <p className="mt-[16px] rounded-[24px] bg-[#F5ECE6] p-[28px] text-center text-[15px] text-[#6B645C]">
          {t("empty")}
        </p>
      ) : (
        <ul className="mt-[16px] grid gap-[16px] sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((f) => {
              const { color, Icon: StatusIcon } = STATUS[f.status];
              const FoodGlyph = ICONS[f.icon];
              const isOpen = open === f.slug;
              return (
                <motion.li
                  key={f.slug}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.92 }}
                  transition={{ type: "spring", stiffness: 260, damping: 26 }}
                  className="overflow-hidden rounded-[24px] border-[1px] border-[#F5ECE6] bg-white shadow-[0_8px_24px_rgba(43,48,58,0.05)]"
                  style={{ borderTop: `4px solid ${color}` }}
                >
                  <div className="p-[18px]">
                    <div className="flex items-start justify-between gap-[10px]">
                      <div className="flex items-center gap-[10px]">
                        <span
                          className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full"
                          style={{ backgroundColor: `${color}1F`, color }}
                        >
                          <FoodGlyph size={20} aria-hidden="true" />
                        </span>
                        <h3 className="text-[16px] font-semibold leading-[1.5] text-[#2B303A]">{f.name}</h3>
                      </div>
                      <span
                        className="flex shrink-0 items-center gap-[4px] rounded-full px-[10px] py-[4px] text-[12px] font-semibold"
                        style={{ backgroundColor: `${color}1F`, color }}
                      >
                        <StatusIcon size={12} aria-hidden="true" />
                        {t(f.status)}
                      </span>
                    </div>

                    <p className="mt-[12px] text-[14px] leading-[1.9] text-[#6B645C]">{f.reason}</p>

                    {f.choking && (
                      <span className="mt-[10px] inline-flex items-center gap-[6px] rounded-full bg-[#D96B6B]/10 px-[10px] py-[4px] text-[12px] font-medium text-[#D96B6B]">
                        <ShieldAlert size={12} aria-hidden="true" />
                        {t("choking")}
                      </span>
                    )}

                    {f.prep && (
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpen(isOpen ? null : f.slug)}
                        className="mt-[12px] flex w-full items-center justify-between border-t-[1px] border-[#F5ECE6] pt-[12px] text-[14px] font-medium text-[#2B303A]"
                      >
                        {t("prep")}
                        <motion.span animate={{ rotate: isOpen ? 180 : 0 }}>
                          <ChevronDown size={16} aria-hidden="true" />
                        </motion.span>
                      </button>
                    )}
                  </div>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="bg-[#FDF8F5] px-[18px] py-[14px] text-[14px] leading-[1.9] text-[#2B303A]/85">
                          {f.prep}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}