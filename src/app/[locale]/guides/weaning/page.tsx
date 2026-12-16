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
    <main className="mx-auto max-w-240 px-5 py-8 md:py-12">
      <Link href="/guides" className="inline-flex items-center gap-1.5 text-[14px] text-[#6B645C] hover:text-[#E88D67]">
        <ArrowRight size={16} className="ltr:rotate-180" aria-hidden="true" />
        {t("back")}
      </Link>

      <header className="relative mt-4 overflow-hidden rounded-3xl bg-[#6FBFD1]/20 px-6 py-9 text-center md:py-12">
        <FloatingShapes />
        <Reveal>
          <div className="relative">
            <span className="inline-block rounded-full bg-white/70 px-3.5 py-1.5 text-[13px] text-[#6B645C]">{t("eyebrow")}</span>
            <h1 className="mt-3.5 text-[34px] leading-[1.3] text-[#2B303A] md:text-[52px]">{t("title")}</h1>
            <p className="mx-auto mt-2 max-w-140 text-[17px] leading-[1.9] text-[#6B645C]">{t("subtitle")}</p>
          </div>
        </Reveal>
      </header>

      <div className="mt-5 flex items-start gap-3 rounded-xl bg-[#8FA6D6]/15 p-3.5">
        <Info size={20} className="mt-0.5 shrink-0 text-[#6C7AB8]" aria-hidden="true" />
        <p className="text-[14px] leading-[1.8] text-[#2B303A]">{t("doctorNote")}</p>
      </div>

      <h2 className="mb-4 mt-8 text-[26px] text-[#2B303A]">{t("articlesTitle")}</h2>
      <Suspense fallback={<ArticleListFallback />}>
        <ArticleList stage="weaning" locale={locale} basePath="/guides/weaning" />
      </Suspense>
    </main>
  );
}