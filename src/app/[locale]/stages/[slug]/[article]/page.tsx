import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowRight, Clock } from "lucide-react";
import { routing } from "../../../../../i18n/routing";
import { Link } from "../../../../../i18n/navigation";
import { getStages } from "../../../../../db/queries";
import { getArticle, listArticleSlugs, listStageArticles } from "../../../../../lib/articles";
import { pick } from "../../../../../lib/localize";
import { Prose } from "@/components/articles/prose";
import { CopyLink } from "@/components/articles/copy-link";
import { Reveal } from "../../../../../components/ui/reveal";
import { SmartImage } from "../../../../../components/ui/smart-image";
import { IconBubble } from "../../../../../components/ui/icon-bubble";
import { BookOpen } from "lucide-react";

export async function generateStaticParams() {
  const stages = await getStages();
  const out: { locale: string; slug: string; article: string }[] = [];
  for (const locale of routing.locales) {
    for (const s of stages) {
      for (const article of await listArticleSlugs(s.slug)) {
        out.push({ locale, slug: s.slug, article });
      }
    }
  }
  return out;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string; article: string }>;
}): Promise<Metadata> {
  const { locale, slug, article } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const a = await getArticle(slug, article, locale);
  return a ? { title: a.title, description: a.summary || undefined } : {};
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string; article: string }>;
}) {
  const { locale, slug, article: articleSlug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const stage = (await getStages()).find((s) => s.slug === slug);
  if (!stage) notFound();
  const article = await getArticle(slug, articleSlug, locale);
  if (!article) notFound();

  const t = await getTranslations("Articles");
  const others = (await listStageArticles(slug, locale)).filter((a) => a.slug !== articleSlug).slice(0, 3);
  const stageTitle = pick(locale, stage.titleAr, stage.titleEn);
  const fallback = article.contentLocale !== locale;

  const dateText = article.date
    ? new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", { dateStyle: "long", timeZone: "UTC" }).format(
        new Date(`${article.date}T00:00:00Z`),
      )
    : null;

  return (
    <main className="mx-auto max-w-[760px] px-[20px] py-[32px] md:py-[48px]">
      <Link
        href={`/stages/${slug}`}
        className="inline-flex items-center gap-[6px] text-[14px] text-[#6B645C] hover:text-[#E88D67]"
      >
        <ArrowRight size={16} className="ltr:rotate-180" aria-hidden="true" />
        {stageTitle}
      </Link>

      <Reveal>
        <h1 className="mt-[16px] text-[34px] leading-[1.4] text-[#2B303A] md:text-[48px]">{article.title}</h1>
        <div className="mt-[14px] flex flex-wrap items-center gap-[10px] text-[13px]">
          <span className="rounded-full bg-[#E88D67] px-[12px] py-[5px] text-white">{stageTitle}</span>
          <span className="flex items-center gap-[4px] text-[#6B645C]">
            <Clock size={14} aria-hidden="true" />
            {t("minutes", { count: article.minutes })}
          </span>
          {dateText && <span className="text-[#6B645C]">{dateText}</span>}
        </div>
      </Reveal>

      <Reveal delay={0.1}>
        <div className="relative mt-[24px] aspect-[16/9] overflow-hidden rounded-[16px] bg-[#F5ECE6]">
          <SmartImage
            src={article.image}
            alt={article.title}
            fallback={<IconBubble color="#E88D67"><BookOpen size={40} aria-hidden="true" /></IconBubble>}
          />
        </div>
      </Reveal>

      {fallback && (
        <p className="mt-[16px] rounded-[12px] bg-[#8FA6D6]/15 p-[12px] text-[14px] text-[#2B303A]">
          {t("fallbackNotice")}
        </p>
      )}

      <article lang={article.contentLocale} dir={article.contentLocale === "ar" ? "rtl" : "ltr"} className="mt-[8px]">
        <Prose>{article.body}</Prose>
      </article>

      <div className="mt-[40px] flex flex-wrap items-center justify-between gap-[12px] border-t-[1px] border-[#F5ECE6] pt-[20px]">
        <CopyLink label={t("share")} done={t("copied")} />
        <p className="text-[12px] leading-[1.8] text-[#6B645C]">{t("disclaimer")}</p>
      </div>

      {others.length > 0 && (
        <section className="mt-[48px]">
          <h2 className="text-[22px] text-[#2B303A]">{t("more")}</h2>
          <ul className="mt-[14px] space-y-[10px]">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/stages/${slug}/${o.slug}`}
                  className="flex items-center justify-between gap-[12px] rounded-[12px] bg-[#F5ECE6] px-[16px] py-[14px] text-[16px] text-[#2B303A] transition-transform hover:-translate-y-[2px]"
                >
                  {o.title}
                  <ArrowRight size={16} className="shrink-0 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}