import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../../i18n/routing";
import { CommunityBody } from "../../../components/community/community-body";

export default async function CommunityPage({
  params, searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Community");

  return (
    <main className="mx-auto max-w-180 px-5 py-10 md:py-14">
      <h1 className="text-[32px] leading-[1.3] text-[#2B303A] md:text-[44px]">{t("title")}</h1>
      <p className="mt-2 text-[16px] leading-[1.9] text-[#6B645C]">{t("subtitle")}</p>
      <p className="mt-1 text-[13px] leading-[1.8] text-[#6B645C]">{t("disclaimer")}</p>

      <Suspense fallback={<div className="mt-6 h-80 animate-pulse rounded-2xl bg-[#F5ECE6]" />}>
        <CommunityBody searchParams={searchParams} />
      </Suspense>
    </main>
  );
}