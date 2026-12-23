import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { Link } from "../../i18n/navigation";
import type { Locale } from "../../i18n/routing";
import { getArticle, listStageArticles } from "../../lib/articles";
import { Prose } from "./prose";
import { CopyLink } from "./copy-link";
import { Reveal } from "../ui/reveal";
import { SmartImage } from "../ui/smart-image";
import { IconBubble } from "../ui/icon-bubble";

export async function ArticleDetail({
  folder,
  articleSlug,
  locale,
  backHref,
  backLabel,
  tag,
  listBase,
}: {
  folder: string;
  articleSlug: string;
  locale: Locale;
  backHref: string;
  backLabel: string;
  tag: string;
  listBase: string;
}) {
  const t = await getTranslations("Articles");
  const article = await getArticle(folder, articleSlug, locale);
  if (!article) notFound();

  const others = (await listStageArticles(folder, locale))
    .filter((a) => a.slug !== articleSlug)
    .slice(0, 3);
  const fallback = article.contentLocale !== locale;
  const dateText = article.date
    ? new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(new Date(`${article.date}T00:00:00Z`))
    : null;

  return (
    <main className="mx-auto max-w-190 px-5 py-8 md:py-12">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-[14px] text-[#6B645C] hover:text-[#E88D67]"
      >
        <ArrowRight size={16} className="ltr:rotate-180" aria-hidden="true" />
        {backLabel}
      </Link>

      <Reveal>
        <h1 className="mt-4 text-[34px] leading-[1.4] text-[#2B303A] md:text-[48px]">
          {article.title}
        </h1>
        <div className="mt-3.5 flex flex-wrap items-center gap-2.5 text-[13px]">
          <span className="rounded-full bg-[#E88D67] px-3 py-1.25 text-white">
            {tag}
          </span>
          <span className="flex items-center gap-1 text-[#6B645C]">
            <Clock size={14} aria-hidden="true" />
            {t("minutes", { count: article.minutes })}
          </span>
          {dateText && <span className="text-[#6B645C]">{dateText}</span>}
        </div>
      </Reveal>

      <Reveal delay={0.1}>
        <div className="relative mt-6 aspect-video overflow-hidden rounded-2xl bg-[#F5ECE6]">
          <SmartImage
            priority={true}
            sizes="(min-width: 1000px) 1000px, 100vw"
            src={article.image}
            alt={article.title}
            fallback={
              <IconBubble color="#E88D67">
                <BookOpen size={40} aria-hidden="true" />
              </IconBubble>
            }
          />
        </div>
      </Reveal>

      {fallback && (
        <p className="mt-4 rounded-xl bg-[#8FA6D6]/15 p-3 text-[14px] text-[#2B303A]">
          {t("fallbackNotice")}
        </p>
      )}

      <article
        lang={article.contentLocale}
        dir={article.contentLocale === "ar" ? "rtl" : "ltr"}
        className="mt-2"
      >
        <Prose>{article.body}</Prose>
      </article>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#F5ECE6] pt-5">
        <CopyLink label={t("share")} done={t("copied")} />
        <p className="text-[12px] leading-[1.8] text-[#6B645C]">
          {t("disclaimer")}
        </p>
      </div>

      {others.length > 0 && (
        <section className="mt-12">
          <h2 className="text-[22px] text-[#2B303A]">{t("more")}</h2>
          <ul className="mt-3.5 space-y-2.5">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`${listBase}/${o.slug}`}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#F5ECE6] px-4 py-3.5 text-[16px] text-[#2B303A] transition-transform hover:-translate-y-0.5"
                >
                  {o.title}
                  <ArrowRight
                    size={16}
                    className="shrink-0 rtl:rotate-180"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

export function ArticleDetailFallback() {
  return (
    <main aria-hidden="true" className="mx-auto max-w-190 px-5 py-8 md:py-12">
      <div className="h-4.5 w-30 animate-pulse rounded bg-[#F5ECE6]" />
      <div className="mt-6 h-12 animate-pulse rounded bg-[#F5ECE6]" />
      <div className="mt-3 h-5 w-1/2 animate-pulse rounded bg-[#F5ECE6]" />
      <div className="mt-6 aspect-video animate-pulse rounded-2xl bg-[#F5ECE6]" />
      <div className="mt-6 h-45 animate-pulse rounded bg-[#F5ECE6]" />
    </main>
  );
}
