import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowRight, Info } from "lucide-react";
import { routing } from "../../../../i18n/routing";
import { Link } from "../../../../i18n/navigation";
import { ArticleList, ArticleListFallback } from "../../../../components/articles/article-list";
import { FloatingShapes } from "../../../../components/guides/floating-shapes";
import { Reveal } from "../../../../components/ui/reveal";

export default async function WeaningPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Weaning");

  return (
    <main className="mx-auto max-w-[960px] px-[20px] py-[32px] md:py-[48px]">
      <Link href="/guides" className="inline-flex items-center gap-[6px] text-[14px] text-[#6B645C] hover:text-[#E88D67]">
        <ArrowRight size={16} className="ltr:rotate-180" aria-hidden="true" />
        {t("back")}
      </Link>

      <header className="relative mt-[16px] overflow-hidden rounded-[24px] bg-[#6FBFD1]/20 px-[24px] py-[36px] text-center md:py-[48px]">
        <FloatingShapes />
        <Reveal>
          <div className="relative">
            <span className="inline-block rounded-full bg-white/70 px-[14px] py-[6px] text-[13px] text-[#6B645C]">{t("eyebrow")}</span>
            <h1 className="mt-[14px] text-[34px] leading-[1.3] text-[#2B303A] md:text-[52px]">{t("title")}</h1>
            <p className="mx-auto mt-[8px] max-w-[560px] text-[17px] leading-[1.9] text-[#6B645C]">{t("subtitle")}</p>
          </div>
        </Reveal>
      </header>

      <div className="mt-[20px] flex items-start gap-[12px] rounded-[12px] bg-[#8FA6D6]/15 p-[14px]">
        <Info size={20} className="mt-[2px] shrink-0 text-[#6C7AB8]" aria-hidden="true" />
        <p className="text-[14px] leading-[1.8] text-[#2B303A]">{t("doctorNote")}</p>
      </div>

      <h2 className="mb-[16px] mt-[32px] text-[26px] text-[#2B303A]">{t("articlesTitle")}</h2>
      <Suspense fallback={<ArticleListFallback />}>
        <ArticleList stage="weaning" locale={locale} basePath="/guides/weaning" />
      </Suspense>
    </main>
  );
}