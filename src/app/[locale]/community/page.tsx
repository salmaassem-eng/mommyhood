import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../../i18n/routing";
import { getCommunityPosts } from "../../../data/community-posts";
import { pick } from "../../../lib/localize";
import { Feed } from "../../../components/community/feed";
import { ComposerGate } from "../../../components/community/composer-gate";

export default async function CommunityPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Community");
  const posts = getCommunityPosts().map((p) => ({
    id: p.id,
    kind: p.kind,
    text: pick(locale, p.questionAr, p.questionEn) ?? "",
    comments: p.comments.map((c) => ({
      id: c.id,
      text: pick(locale, c.bodyAr, c.bodyEn) ?? "",
    })),
    options: p.options?.map((o) => ({ id: o.id, text: pick(locale, o.ar, o.en) ?? "" })),
  }));

  return (
    <main className="mx-auto max-w-[720px] px-[20px] py-[40px] md:py-[56px]">
      <h1 className="text-[32px] font-bold leading-[1.3] text-[#2B303A] md:text-[44px]">{t("title")}</h1>
      <p className="mt-[8px] text-[16px] leading-[1.9] text-[#6B645C]">{t("subtitle")}</p>
      <p className="mt-[4px] text-[13px] leading-[1.8] text-[#6B645C]">{t("disclaimer")}</p>

      <div className="mt-[24px]">
        <Suspense fallback={<div className="h-[72px] rounded-[24px] bg-white" />}>
          <ComposerGate />
        </Suspense>
      </div>

      <div className="mt-[20px]">
        <Feed posts={posts} />
      </div>
    </main>
  );
}