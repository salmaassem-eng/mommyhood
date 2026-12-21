import { Suspense } from "react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../../../../i18n/routing";
import { getStages } from "../../../../../db/queries";
import { getArticle, listArticleSlugs } from "../../../../../lib/articles";
import { pick } from "../../../../../lib/localize";
import {
  ArticleDetail,
  ArticleDetailFallback,
} from "../../../../../components/articles/article-detail";

export async function generateStaticParams() {
  const stages = await getStages();
  const out: { locale: string; slug: string; article: string }[] = [];
  for (const locale of routing.locales) {
    for (const s of stages) {
      for (const article of await listArticleSlugs(s.slug)) out.push({ locale, slug: s.slug, article });
    }
  }
  // Next لازم ياخد عنصر واحد على الأقل
  return out.length ? out : [{ locale: routing.locales[0], slug: stages[0]?.slug ?? "newborn", article: "none" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string; article: string }>;
}): Promise<Metadata> {
  const { locale, slug, article } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const a = await getArticle(slug, article, locale);
  return a ? { title: a.title, description: a.summary || undefined } : {};
}

type StageArticlePageProps = {
  params: Promise<{ locale: string; slug: string; article: string }>;
};

export default function StageArticlePage({ params }: StageArticlePageProps) {
  return (
    <Suspense fallback={<ArticleDetailFallback />}>
      <StageArticleContent params={params} />
    </Suspense>
  );
}

async function StageArticleContent({ params }: StageArticlePageProps) {
  const { locale, slug, article } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const stage = (await getStages()).find((s) => s.slug === slug);
  if (!stage) notFound();
  const title = pick(locale, stage.titleAr, stage.titleEn) ?? slug;

  return (
    <ArticleDetail
      folder={slug}
      articleSlug={article}
      locale={locale}
      backHref={`/stages/${slug}`}
      backLabel={title}
      tag={title}
      listBase={`/stages/${slug}`}
    />
  );
}