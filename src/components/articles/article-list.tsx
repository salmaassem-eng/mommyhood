import { getTranslations } from "next-intl/server";
import { ArrowRight, Clock } from "lucide-react";
import { Link } from "../../i18n/navigation";
import type { Locale } from "../../i18n/routing";
import { listStageArticles } from "../../lib/articles";
import { Reveal } from "../ui/reveal";
import { SmartImage } from "../ui/smart-image";
import { IconBubble } from "../ui/icon-bubble";
import { BookOpen } from "lucide-react";

export async function ArticleList({
    stage, locale, basePath,
}: { stage: string; locale: Locale; basePath?: string }) {
    const t = await getTranslations("Articles");
    const articles = await listStageArticles(stage, locale);

    if (articles.length === 0) {
        return (
            <p className="rounded-2xl bg-[#F5ECE6] p-7 text-center text-[15px] text-[#6B645C]">
                {t("empty")}
            </p>
        );
    }

    return (
        <ul className="space-y-4">
            {articles.map((a, i) => (
                <li key={a.slug}>
                    <Reveal inView delay={Math.min(i, 3) * 0.06}>
                        <Link
                            href={`${basePath ?? `/stages/${stage}`}/${a.slug}`}
                            className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_8px_24px_rgba(43,48,58,0.06)] transition-transform hover:-translate-y-0.75 sm:flex-row"
                        >
                            <div className="relative aspect-[16/10] w-full shrink-0 bg-[#F5ECE6] sm:aspect-auto sm:min-h-45 sm:w-75">
                                <SmartImage
                                    priority={i < 2}
                                    sizes="(min-width: 640px) 300px, 100vw"
                                    src={a.image}
                                    alt=""
                                    fallback={<IconBubble color="#E88D67"><BookOpen size={30} aria-hidden="true" /></IconBubble>}
                                />
                            </div>
                            <div className="flex flex-1 flex-col justify-center gap-2 p-5">
                                <h3 className="text-[22px] leading-[1.5] text-[#2B303A] transition-colors group-hover:text-[#E88D67]">
                                    {a.title}
                                </h3>
                                {a.summary && (
                                    <p className="line-clamp-2 text-[15px] leading-[1.8] text-[#6B645C]">{a.summary}</p>
                                )}
                                <div className="flex items-center justify-between gap-2 text-[13px] text-[#6B645C]">
                                    <span className="flex items-center gap-1.5">
                                        <Clock size={14} aria-hidden="true" />
                                        {t("minutes", { count: a.minutes })}
                                    </span>
                                    <span className="flex items-center gap-1.5 text-[#E88D67]">
                                        {t("readMore")}
                                        <ArrowRight size={14} className="rtl:rotate-180" aria-hidden="true" />
                                    </span>
                                </div>
                            </div>
                        </Link>
                    </Reveal>
                </li>
            ))}
        </ul>
    );
}

export function ArticleListFallback() {
    return <div aria-hidden="true" className="h-45 animate-pulse rounded-2xl bg-[#F5ECE6]" />;
}