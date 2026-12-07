import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { routing } from "../../../../i18n/routing";
import { Link } from "../../../../i18n/navigation";
import { AGE_BANDS, getFoods, statusAt } from "../../../../data/foods";
import { pick } from "../../../../lib/localize";
import { FoodExplorer } from "../../../../components/food/food-explorer";
import { Readiness } from "../../../../components/food/readiness";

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
    prep: pick(locale, f.prepAr, f.prepEn) ?? "",
    choking: f.choking,
    byBand: Object.fromEntries(
      AGE_BANDS.map((b) => {
        const r = statusAt(f, b.startMonths);
        return [
          b.id,
          r ? { status: r.status, reason: pick(locale, r.reasonAr, r.reasonEn) ?? "" } : null,
        ];
      }),
    ),
  }));

  const bands = AGE_BANDS.map((b) => ({
    id: b.id,
    label: t(`bands.${b.id}`),
    texture: t(`textures.${b.id}`),
  }));

  return (
    <main className="mx-auto max-w-[1200px] px-[20px] py-[40px] md:py-[56px]">
      <span className="inline-block rounded-full bg-[#F5ECE6] px-[14px] py-[6px] text-[13px] font-medium text-[#6B645C]">
        {t("eyebrow")}
      </span>
      <h1 className="mt-[16px] max-w-[760px] text-[32px] font-bold leading-[1.4] text-[#2B303A] md:text-[48px]">
        {t("title")}
      </h1>
      <p className="mt-[10px] max-w-[620px] text-[16px] leading-[1.9] text-[#6B645C]">{t("subtitle")}</p>
      <p className="mt-[6px] max-w-[620px] text-[13px] leading-[1.8] text-[#6B645C]">{t("disclaimer")}</p>

      <div className="mt-[32px]">
        {items.length === 0 ? (
          <p className="rounded-[24px] bg-[#F5ECE6] p-[28px] text-center text-[15px] text-[#6B645C]">
            {t("underReview")}
          </p>
        ) : (
          <FoodExplorer items={items} bands={bands} />
        )}
      </div>

      <Readiness />

      <div className="mt-[72px] flex flex-col items-center justify-between gap-[16px] rounded-[32px] bg-[#F5ECE6] p-[28px] text-center md:flex-row md:text-start">
        <p className="text-[20px] font-bold text-[#2B303A]">{t("communityTitle")}</p>
        <Link
          href="/community"
          className="inline-flex items-center gap-[8px] rounded-full bg-[#2B303A] px-[24px] py-[12px] text-[15px] font-semibold text-white transition-transform hover:scale-[1.03]"
        >
          {t("communityCta")}
          <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
}