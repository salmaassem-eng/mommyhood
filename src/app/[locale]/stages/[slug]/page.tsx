import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { routing } from "../../../../i18n/routing";
import { Link } from "../../../../i18n/navigation";
import { getStages } from "../../../../db/queries";
import { pick } from "../../../../lib/localize";
import { ArticleList, ArticleListFallback } from "../../../../components/articles/article-list";

export async function generateStaticParams() {
  const stages = await getStages();
  return routing.locales.flatMap((locale) => stages.map((s) => ({ locale, slug: s.slug })));
}

type StagePageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export default function StagePage({ params }: StagePageProps) {
  return (
    <Suspense fallback={<ArticleListFallback />}>
      <StagePageContent params={params} />
    </Suspense>
  );
}

async function StagePageContent({ params }: StagePageProps) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const stages = await getStages();
  const stage = stages.find((s) => s.slug === slug);
  if (!stage) notFound();

  const t = await getTranslations("Stage");
  const a = await getTranslations("Articles");

  return (
    <main className="mx-auto max-w-240 px-5 py-10 md:py-14">
      <Link href="/" className="inline-flex items-center gap-1.5 text-[14px] text-[#6B645C] hover:text-[#E88D67]">
        <ArrowRight size={16} className="ltr:rotate-180" aria-hidden="true" />
        {t("back")}
      </Link>

      <h1 className="mt-4 text-[36px] leading-[1.3] text-[#2B303A] md:text-[52px]">
        {pick(locale, stage.titleAr, stage.titleEn)}
      </h1>
      <p className="mt-2.5 max-w-150 text-[17px] leading-[1.9] text-[#6B645C]">
        {pick(locale, stage.descriptionAr, stage.descriptionEn)}
      </p>

      <h2 className="mt-10 mb-4 text-[26px] text-[#2B303A]">{a("title")}</h2>
      <Suspense fallback={<ArticleListFallback />}>
        <ArticleList stage={slug} locale={locale} />
      </Suspense>
    </main>
  );
}