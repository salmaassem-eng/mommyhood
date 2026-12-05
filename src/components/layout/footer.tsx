import { getLocale, getTranslations } from "next-intl/server";
import { ArrowUpRight, Heart, Mail } from "lucide-react";
import { Link } from "../../i18n/navigation";
import type { Locale } from "../../i18n/routing";
import { getStages } from "../../db/queries";
import { pick } from "../../lib/localize";
import { site } from "../../data/site";
import { Logo } from "./logo";

const linkClass = "text-[15px] text-[#2B303A] transition-colors hover:text-[#E88D67]";

export async function Footer() {
  const t = await getTranslations("Footer");
  const nav = await getTranslations("Nav");
  const locale = (await getLocale()) as Locale;
  const stages = await getStages(); // مكاشية

  const explore = [
    { href: "/", label: t("home") },
    { href: "/planners/sleep", label: t("sleepPlanner") },
    { href: "/planners/weaning", label: t("weaningPlanner") },
    { href: "/guides/food", label: t("foodGuide") },
    { href: "/guides/play", label: t("playHub") },
    { href: "/guides/articles", label: t("articles") },
    { href: "/community", label: t("community") },
  ];
  const socials = site.social.filter((s) => s.url);

  return (
    <footer className="mt-[40px] rounded-t-[40px] bg-[#F5ECE6]">
      <div className="mx-auto max-w-[1200px] px-[20px] pb-[32px] pt-[56px]">
        {/* شريط التواصل */}
        <div className="flex flex-col items-start justify-between gap-[24px] rounded-[32px] bg-[#E88D67] p-[32px] md:flex-row md:items-center md:p-[48px]">
          <div>
            <h2 className="text-[26px] font-bold leading-[1.4] text-white md:text-[34px]">{t("ctaTitle")}</h2>
            <p className="mt-[6px] text-[16px] leading-[1.8] text-white/90">{t("ctaText")}</p>
          </div>
          <a
            href={`mailto:${site.email}`}
            className="inline-flex shrink-0 items-center gap-[8px] rounded-full bg-white px-[28px] py-[12px] text-[15px] font-semibold text-[#2B303A] transition-transform hover:scale-[1.03]"
          >
            <Mail size={18} aria-hidden="true" />
            {t("ctaButton")}
          </a>
        </div>

        {/* الأعمدة */}
        <div className="mt-[48px] grid gap-[40px] md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo name={nav("brand")} />
            <p className="mt-[16px] max-w-[320px] text-[14px] leading-[1.9] text-[#6B645C]">{t("about")}</p>
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-[#2B303A]">{t("explore")}</h3>
            <ul className="mt-[16px] space-y-[12px]">
              {explore.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkClass}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-[#2B303A]">{t("stages")}</h3>
            <ul className="mt-[16px] space-y-[12px]">
              {stages.map((s) => (
                <li key={s.id}>
                  <Link href={`/stages/${s.slug}`} className={linkClass}>
                    {pick(locale, s.titleAr, s.titleEn)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-[#2B303A]">{t("contact")}</h3>
            <ul className="mt-[16px] space-y-[12px]">
              <li>
                <a href={`mailto:${site.email}`} className={`${linkClass} inline-flex items-center gap-[6px]`}>
                  <Mail size={16} aria-hidden="true" />
                  <span dir="ltr">{site.email}</span>
                </a>
              </li>
              {socials.map((s) => (
                <li key={s.name}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className={`${linkClass} inline-flex items-center gap-[4px]`}>
                    {s.name}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* الشريط السفلي */}
        <div className="mt-[48px] flex flex-col gap-[12px] border-t-[1px] border-[#E88D67]/25 pt-[24px] text-[13px] text-[#6B645C] md:flex-row md:items-center md:justify-between">
          <p>© {site.since} {nav("brand")}. {t("rights")}</p>
          <p className="max-w-[520px] leading-[1.8]">{t("disclaimer")}</p>
          <p className="inline-flex items-center gap-[6px]">
            {t("madeWith")}
            <Heart size={14} fill="#E88D67" className="text-[#E88D67]" aria-hidden="true" />
          </p>
        </div>
      </div>
    </footer>
  );
}