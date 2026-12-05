import { getTranslations } from "next-intl/server";
import { Heart, MessageCircle } from "lucide-react";
import type { Locale } from "../../i18n/routing";
import { getStageQA } from "../../data/stage-qa";
import { pick } from "../../lib/localize";
import { Reveal } from "../ui/reveal";

export async function QASection({ slug, locale }: { slug: string; locale: Locale }) {
  const posts = getStageQA(slug);
  if (posts.length === 0) return null;
  const t = await getTranslations("QA");

  return (
    <section className="mt-[48px]">
      <h2 className="text-[24px] font-bold text-[#2B303A]">{t("title")}</h2>
      <p className="mt-[6px] text-[14px] leading-[1.8] text-[#6B645C]">{t("disclaimer")}</p>

      <div className="mt-[20px] divide-y-[1px] divide-[#E88D67]/20 overflow-hidden rounded-[28px] bg-[#F5ECE6]">
        {posts.map((post, i) => (
          <Reveal inView key={post.id} delay={i * 0.06}>
            <article className="p-[20px] md:p-[28px]">
              <div className="flex gap-[12px]">
                <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-[#FDF8F5] text-[#7A9E7E]">
                  <MessageCircle size={20} aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1">
                  <span className="text-[13px] font-medium text-[#6B645C]">{t("commonQuestion")}</span>
                  <h3 className="mt-[2px] text-[18px] font-semibold leading-[1.6] text-[#2B303A]">
                    {pick(locale, post.questionAr, post.questionEn)}
                  </h3>
                  <p className="mt-[6px] flex items-center gap-[6px] text-[13px] text-[#6B645C]">
                    <MessageCircle size={14} aria-hidden="true" />
                    {t("comments", { count: post.comments.length })}
                  </p>

                  <ul className="mt-[16px] space-y-[18px] border-s-[2px] border-[#E88D67]/30 ps-[16px]">
                    {post.comments.map((c) => (
                      <li key={c.id} className="flex gap-[10px]">
                        <span className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-[#E88D67] text-white">
                          <Heart size={14} fill="currentColor" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <span className="text-[13px] font-semibold text-[#2B303A]">{t("team")}</span>
                          <p className="mt-[2px] text-[15px] leading-[1.9] text-[#2B303A]/85">
                            {pick(locale, c.bodyAr, c.bodyEn)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <p className="mt-[14px] text-center text-[13px] text-[#6B645C]">{t("joinSoon")}</p>
    </section>
  );
}