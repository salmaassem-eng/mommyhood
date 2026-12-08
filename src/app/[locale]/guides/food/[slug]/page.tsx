import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowRight, ShieldAlert } from "lucide-react";
import { routing } from "../../../../../i18n/routing";
import { Link } from "../../../../../i18n/navigation";
import { AGE_BANDS, allFoodSlugs, getFoodBySlug, statusAt } from "../../../../../data/foods";
import { foodSteps } from "../../../../../data/food-steps";
import { pick } from "../../../../../lib/localize";
import { ICONS, STATUS } from "../../../../../components/food/food-meta";
import { Reveal } from "../../../../../components/ui/reveal";
import { SmartImage } from "../../../../../components/ui/smart-image";
import { IconBubble } from "../../../../../components/ui/icon-bubble";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => allFoodSlugs().map((slug) => ({ locale, slug })));
}

export default async function FoodDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const food = getFoodBySlug(slug);
  if (!food) notFound();

  const t = await getTranslations("Food");
  const name = pick(locale, food.nameAr, food.nameEn) ?? food.slug;
  const Glyph = ICONS[food.icon];

  const ages = AGE_BANDS.map((b) => {
    const r = statusAt(food, b.startMonths);
    return {
      id: b.id,
      label: t(`bands.${b.id}`),
      status: r?.status ?? null,
      reason: r ? (pick(locale, r.reasonAr, r.reasonEn) ?? "") : "",
    };
  });

  const extra = foodSteps[slug];
  const steps = (
    extra?.steps.map((s) => pick(locale, s.ar, s.en) ?? "") ?? [pick(locale, food.prepAr, food.prepEn) ?? ""]
  ).filter(Boolean);

  return (
    <main className="mx-auto max-w-[1000px] px-[20px] py-[32px] md:py-[48px]">
      <Link href="/guides/food" className="inline-flex items-center gap-[6px] text-[14px] text-[#6B645C] hover:text-[#E88D67]">
        <ArrowRight size={16} className="ltr:rotate-180" aria-hidden="true" />
        {t("back")}
      </Link>

      <div className="mt-[20px] grid items-center gap-[28px] md:grid-cols-2">
        <Reveal>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[32px] bg-[#F5ECE6]">
            <SmartImage
              src={`/images/foods/${slug}.jpg`}
              alt={name}
              fallback={<IconBubble color="#E88D67"><Glyph size={40} aria-hidden="true" /></IconBubble>}
            />
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <h1 className="text-[36px] leading-[1.3] text-[#2B303A] md:text-[48px]">{name}</h1>
          {food.choking && (
            <p className="mt-[10px] inline-flex items-center gap-[8px] rounded-full bg-[#D96B6B]/10 px-[14px] py-[8px] text-[14px] text-[#D96B6B]">
              <ShieldAlert size={16} aria-hidden="true" />
              {t("choking")}
            </p>
          )}
          <p className="mt-[20px] text-[14px] text-[#6B645C]">{t("byAge")}</p>
          <ul className="mt-[8px] space-y-[10px]">
            {ages.map((a, i) => {
              if (!a.status) return null;
              const { color, Icon } = STATUS[a.status];
              return (
                <Reveal key={a.id} delay={0.2 + i * 0.12} y={14}>
                  <li className="rounded-[20px] p-[14px]" style={{ backgroundColor: `${color}1A` }}>
                    <div className="flex items-center justify-between gap-[8px]">
                      <span className="text-[15px] text-[#2B303A]">{a.label}</span>
                      <span
                        className="flex items-center gap-[4px] rounded-full px-[10px] py-[4px] text-[12px] text-white"
                        style={{ backgroundColor: color }}
                      >
                        <Icon size={12} aria-hidden="true" />
                        {t(a.status)}
                      </span>
                    </div>
                    {a.reason && <p className="mt-[6px] text-[13px] leading-[1.8] text-[#2B303A]/80">{a.reason}</p>}
                  </li>
                </Reveal>
              );
            })}
          </ul>
        </Reveal>
      </div>

      <section className="mt-[56px]">
        <Reveal inView>
          <h2 className="text-[28px] text-[#2B303A] md:text-[36px]">{t("howTo")}</h2>
        </Reveal>

        {extra?.video && (
          <Reveal inView>
            <video
              controls
              playsInline
              preload="metadata"
              src={extra.video}
              className="mt-[20px] w-full rounded-[28px] bg-[#2B303A]"
            />
          </Reveal>
        )}

        <ol className="mt-[20px] space-y-[20px]">
          {steps.map((text, i) => (
            <li key={i}>
              <Reveal inView delay={0.05}>
                <div className="flex flex-col gap-[16px] overflow-hidden rounded-[28px] bg-white p-[16px] shadow-[0_8px_24px_rgba(43,48,58,0.08)] sm:flex-row sm:items-center">
                  <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[20px] bg-[#F5ECE6] sm:w-[260px]">
                    <SmartImage
                      src={`/images/foods/${slug}-${i + 1}.jpg`}
                      alt=""
                      fallback={<IconBubble color="#E88D67"><Glyph size={30} aria-hidden="true" /></IconBubble>}
                    />
                    <span className="absolute start-[10px] top-[10px] flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#E88D67] text-[16px] text-white">
                      {i + 1}
                    </span>
                  </div>
                  <p className="text-[18px] leading-[1.9] text-[#2B303A]">{text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <p className="mt-[40px] text-center text-[13px] text-[#6B645C]">{t("disclaimer")}</p>
    </main>
  );
}