import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../../../i18n/routing";
import { AGE_BANDS, getFoods, statusAt } from "../../../../data/foods";
import { pick } from "../../../../lib/localize";
import { FoodExplorer } from "../../../../components/food/food-explorer";
import { Readiness } from "../../../../components/food/readiness";
import { FloatingShapes } from "../../../../components/guides/floating-shapes";
import { Reveal } from "../../../../components/ui/reveal";

export default async function FoodGuidePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Food");

  const items = getFoods().map((f) => ({
    slug: f.slug,
    icon: f.icon,
    name: pick(locale, f.nameAr, f.nameEn) ?? f.slug,
    choking: f.choking,
    byBand: Object.fromEntries(
      AGE_BANDS.map((b) => {
        const r = statusAt(f, b.startMonths);
        return [b.id, r ? { status: r.status } : null];
      }),
    ),
  }));

  const bands = AGE_BANDS.map((b) => ({
    id: b.id,
    label: t(`bands.${b.id}`),
    texture: t(`textures.${b.id}`),
  }));

  return (
    <main className="mx-auto max-w-[1200px] px-[20px] py-[32px] md:py-[48px]">
      <header className="relative overflow-hidden rounded-[40px] bg-[#7A9E7E]/15 px-[24px] py-[40px] text-center md:py-[56px]">
        <FloatingShapes />
        <Reveal>
          <div className="relative">
            <span className="inline-block rounded-full bg-white/70 px-[14px] py-[6px] text-[13px] text-[#6B645C]">
              {t("eyebrow")}
            </span>
            <h1 className="mt-[14px] text-[36px] leading-[1.3] text-[#2B303A] md:text-[56px]">{t("title")}</h1>
            <p className="mt-[6px] text-[17px] text-[#6B645C]">{t("subtitle")}</p>
          </div>
        </Reveal>
      </header>

      <Readiness />

      <section className="mt-[56px]">
        <Reveal inView>
          <h2 className="text-[28px] text-[#2B303A] md:text-[40px]">{t("exploreTitle")}</h2>
        </Reveal>
        <div className="mt-[20px]">
          {items.length === 0 ? (
            <p className="rounded-[24px] bg-[#F5ECE6] p-[28px] text-center text-[15px] text-[#6B645C]">
              {t("underReview")}
            </p>
          ) : (
            <FoodExplorer items={items} bands={bands} />
          )}
        </div>
      </section>

      <p className="mt-[32px] text-center text-[13px] text-[#6B645C]">{t("disclaimer")}</p>
    </main>
  );
}