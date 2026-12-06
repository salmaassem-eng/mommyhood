import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../../../i18n/routing";
import { Link } from "../../../../i18n/navigation";
import { getStages } from "../../../../db/queries";
import { pick } from "../../../../lib/localize";

export async function generateStaticParams() {
  const stages = await getStages();
  return routing.locales.flatMap((locale) =>
    stages.map((s) => ({ locale, slug: s.slug })),
  );
}

export default async function StagePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const stages = await getStages(); // مكاشية، مفيش query زيادة
  const stage = stages.find((s) => s.slug === slug);
  if (!stage) notFound();

  const t = await getTranslations("Stage");

  return (
    <main className="mx-auto max-w-[960px] px-[20px] py-[48px]">
      <Link href="/" className="inline-flex items-center gap-[6px] text-[14px] text-[#6B645C] hover:text-[#E88D67]">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="rtl:rotate-180" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
        {t("back")}
      </Link>

      <h1 className="mt-[20px] text-[36px] font-bold leading-[1.3] text-[#2B303A] md:text-[48px]">
        {pick(locale, stage.titleAr, stage.titleEn)}
      </h1>
      <p className="mt-[12px] max-w-[600px] text-[17px] leading-[1.9] text-[#6B645C]">
        {pick(locale, stage.descriptionAr, stage.descriptionEn)}
      </p>

      <div className="mt-[40px] rounded-[24px] bg-[#F5ECE6] p-[28px] text-center text-[#6B645C]">
        {t("soon")}
      </div>
          </main>
  );
}