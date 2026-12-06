import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../i18n/routing";
import { Hero } from "../../components/home/hero";
import { FeaturesSection } from "../../components/home/features-section";
import { StagesSection } from "../../components/home/stages-section";
import { TrendingPosts } from "../../components/home/trending-posts";
import { EssentialsSection } from "../../components/home/essentials-section";
import { FinalCta } from "../../components/home/final-cta";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <main>
      <Hero />
      <FeaturesSection />
      <StagesSection />
      <TrendingPosts />
      <EssentialsSection />
      <FinalCta />
    </main>
  );
}