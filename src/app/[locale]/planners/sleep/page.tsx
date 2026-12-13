import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../../../i18n/routing";
import { FloatingShapes } from "../../../../components/guides/floating-shapes";
import { Reveal } from "../../../../components/ui/reveal";
import { PlannerLoader } from "../../../../components/sleep/planner-loader";

export default async function SleepPlannerPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Sleep");

  return (
    <main className="mx-auto max-w-[1200px] px-[20px] py-[32px] md:py-[48px]">
      <header className="relative overflow-hidden rounded-[24px] bg-[#8FA6D6]/20 px-[24px] py-[36px] text-center md:py-[48px]">
        <FloatingShapes />
        <Reveal>
          <div className="relative">
            <span className="inline-block rounded-full bg-white/70 px-[14px] py-[6px] text-[13px] text-[#6B645C]">
              {t("eyebrow")}
            </span>
            <h1 className="mt-[14px] text-[34px] leading-[1.3] text-[#2B303A] md:text-[52px]">{t("title")}</h1>
            <p className="mt-[6px] text-[17px] text-[#6B645C]">{t("subtitle")}</p>
          </div>
        </Reveal>
      </header>

      <div className="mt-[28px]">
        <Suspense fallback={<div className="h-[480px] animate-pulse rounded-[20px] bg-[#F5ECE6]" />}>
          <PlannerLoader locale={locale} />
        </Suspense>
      </div>

      <p className="mt-[28px] text-center text-[13px] leading-[1.8] text-[#6B645C]">{t("disclaimer")}</p>
    </main>
  );
}