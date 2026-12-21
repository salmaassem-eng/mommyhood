import { Suspense } from "react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../../../../i18n/routing";
import { getArticle, listArticleSlugs } from "../../../../../lib/articles";
import {
  ArticleDetail,
  ArticleDetailFallback,
} from "../../../../../components/articles/article-detail";

export async function generateStaticParams() {
  const slugs = await listArticleSlugs("weaning");
  const list = slugs.length ? slugs : ["none"];
  return routing.locales.flatMap((locale) => list.map((article) => ({ locale, article })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; article: string }>;
}): Promise<Metadata> {
  const { locale, article } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const a = await getArticle("weaning", article, locale);
  return a ? { title: a.title, description: a.summary || undefined } : {};
}

type WeaningArticlePageProps = {
  params: Promise<{ locale: string; article: string }>;
};

export default function WeaningArticlePage({ params }: WeaningArticlePageProps) {
  return (
    <Suspense fallback={<ArticleDetailFallback />}>
      <WeaningArticleContent params={params} />
    </Suspense>
  );
}

async function WeaningArticleContent({ params }: WeaningArticlePageProps) {
  const { locale, article } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Weaning");
  return (
    <ArticleDetail
      folder="weaning"
      articleSlug={article}
      locale={locale}
      backHref="/guides/weaning"
      backLabel={t("title")}
      tag={t("eyebrow")}
      listBase="/guides/weaning"
    />
  );
}