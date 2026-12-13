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
    <main className="mx-auto max-w-[720px] px-[20px] py-[40px] md:py-[56px]">
      <h1 className="text-[32px] leading-[1.3] text-[#2B303A] md:text-[44px]">{t("title")}</h1>
      <p className="mt-[8px] text-[16px] leading-[1.9] text-[#6B645C]">{t("subtitle")}</p>
      <p className="mt-[4px] text-[13px] leading-[1.8] text-[#6B645C]">{t("disclaimer")}</p>

      <Suspense fallback={<div className="mt-[24px] h-[320px] animate-pulse rounded-[16px] bg-[#F5ECE6]" />}>
        <CommunityBody searchParams={searchParams} />
      </Suspense>
    </main>
  );
}