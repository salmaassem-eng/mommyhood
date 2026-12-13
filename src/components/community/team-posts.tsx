import { getLocale, getTranslations } from "next-intl/server";
import { Heart } from "lucide-react";
import type { Locale } from "../../i18n/routing";
import { getCommunityPosts } from "../../data/community-posts";
import { pick } from "../../lib/localize";

export async function TeamPosts() {
  const posts = getCommunityPosts();
  if (posts.length === 0) return null;
  const t = await getTranslations("Community");
  const locale = (await getLocale()) as Locale;

  return (
    <section className="mt-[56px]">
      <h2 className="text-[24px] text-[#2B303A]">{t("teamTitle")}</h2>
      <p className="mt-[4px] text-[14px] text-[#6B645C]">{t("teamSubtitle")}</p>
      <div className="mt-[16px] space-y-[12px]">
        {posts.map((p) => (
          <article key={p.id} id={`post-${p.id}`} className="scroll-mt-[96px] rounded-[16px] bg-[#F5ECE6] p-[18px]">
            <h3 className="text-[18px] leading-[1.6] text-[#2B303A]">{pick(locale, p.questionAr, p.questionEn)}</h3>
            {p.options && (
              <ul className="mt-[8px] flex flex-wrap gap-[8px]">
                {p.options.map((o) => (
                  <li key={o.id} className="rounded-full bg-white px-[12px] py-[5px] text-[14px] text-[#2B303A]">{pick(locale, o.ar, o.en)}</li>
                ))}
              </ul>
            )}
            <ul className="mt-[12px] space-y-[12px]">
              {p.comments.map((c) => (
                <li key={c.id} className="flex gap-[10px]">
                  <span className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-[#E88D67] text-white">
                    <Heart size={14} fill="currentColor" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="text-[13px] text-[#2B303A]">{t("team")}</span>
                    <p className="mt-[2px] text-[14px] leading-[1.9] text-[#2B303A]/85">{pick(locale, c.bodyAr, c.bodyEn)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}