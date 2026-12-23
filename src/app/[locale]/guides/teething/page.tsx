import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../../../i18n/routing";
import { ArticleTopicPage } from "../../../../components/articles/topic-page";

export default async function TeethingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return <ArticleTopicPage locale={locale} folder="teething" ns="Teething" color="#F2C14E" basePath="/guides/teething" />;
}