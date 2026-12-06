import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, Heart, MessageCircle } from "lucide-react";
import { Link } from "../../i18n/navigation";
import type { Locale } from "../../i18n/routing";
import { getCommunityPosts } from "../../data/community-posts";
import { pick } from "../../lib/localize";
import { Reveal } from "../ui/reveal";
import { SectionHeading } from "./section-heading";

export async function TrendingPosts() {
  const posts = getCommunityPosts();
  if (posts.length === 0) return null;
  const t = await getTranslations("Trending");
  const locale = (await getLocale()) as Locale;

  return (
    <section className="mx-auto max-w-[1200px] px-[20px] py-[40px] md:py-[72px]">
      <Reveal inView>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
      </Reveal>

      <Reveal inView delay={0.1}>
        <div className="mt-[32px] grid overflow-hidden rounded-[32px] bg-[#F5ECE6] md:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.id}
              className="flex flex-col border-t-[1px] border-[#E88D67]/20 p-[24px] first:border-t-0 md:border-t-0 md:border-s-[1px] md:first:border-s-0"
            >
              <h3 className="text-[18px] font-semibold leading-[1.6] text-[#2B303A]">
                {pick(locale, post.questionAr, post.questionEn)}
              </h3>

              <ul className="mt-[16px] flex-1 space-y-[16px]">
                {post.comments.map((c) => (
                  <li key={c.id} className="flex gap-[10px]">
                    <span className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-[#E88D67] text-white">
                      <Heart size={14} fill="currentColor" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[13px] font-semibold text-[#2B303A]">{t("team")}</span>
                      <p className="mt-[2px] text-[14px] leading-[1.9] text-[#2B303A]/85">
                        {pick(locale, c.bodyAr, c.bodyEn)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <p className="mt-[16px] flex items-center gap-[6px] text-[13px] text-[#6B645C]">
                <MessageCircle size={14} aria-hidden="true" />
                {t("comments", { count: post.comments.length })}
              </p>
            </article>
          ))}
        </div>
      </Reveal>

      <div className="mt-[24px] text-center">
        <Link
          href="/community"
          className="inline-flex items-center gap-[8px] rounded-full bg-[#2B303A] px-[24px] py-[12px] text-[15px] font-semibold text-white transition-transform hover:scale-[1.03]"
        >
          {t("cta")}
          <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}