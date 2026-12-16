import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "../../i18n/navigation";
import type { Locale } from "../../i18n/routing";
import { getCommunityPosts } from "../../data/community-posts";
import { pick } from "../../lib/localize";
import { Reveal } from "../ui/reveal";
import { SectionHeading } from "./section-heading";
import { PopupList } from "./popup-list";

export async function TrendingPosts() {
  const posts = getCommunityPosts().slice(0, 3);
  if (posts.length === 0) return null;
  const t = await getTranslations("Trending");
  const locale = (await getLocale()) as Locale;

  const items = posts.map((p) => ({
    id: p.id,
    text: pick(locale, p.questionAr, p.questionEn) ?? "",
    count: p.comments.length,
  }));

  return (
    <section className="mx-auto max-w-300 px-5 py-10 md:py-18">
      <div className="rounded-3xl bg-[#F5ECE6] px-5 py-10 md:py-16">
        <Reveal inView>
          <SectionHeading eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
        </Reveal>

        <div className="mt-10">
          <PopupList items={items} />
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/community"
            className="inline-flex items-center gap-2 rounded-full bg-[#2B303A] px-6 py-3 text-[15px] font-semibold text-white transition-transform hover:scale-[1.03]"
          >
            {t("cta")}
            <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}