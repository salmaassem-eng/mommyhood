import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { routing } from "../../../../../i18n/routing";
import { Link } from "../../../../../i18n/navigation";
import { AGES, SCREEN_BY_AGE, getActivities } from "../../../../../data/play";
import { pick } from "../../../../../lib/localize";
import { SCREEN_COLOR } from "../../../../../components/play/play-meta";
import { ActivityExplorer } from "../../../../../components/play/activity-explorer";
import { FloatingShapes } from "../../../../../components/guides/floating-shapes";
import { Reveal } from "../../../../../components/ui/reveal";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => AGES.map((a) => ({ locale, age: a.id })));
}

type PlayAgePageProps = {
  params: Promise<{ locale: string; age: string }>;
};

export default function PlayAgePage({ params }: PlayAgePageProps) {
  return (
    <Suspense
      fallback={
        <main aria-hidden="true" className="mx-auto max-w-300 px-5 py-8 md:py-12">
          <div className="h-56 animate-pulse rounded-3xl bg-[#F5ECE6]" />
          <div className="mt-7 h-80 animate-pulse rounded-2xl bg-[#F5ECE6]" />
        </main>
      }
    >
      <PlayAgeContent params={params} />
    </Suspense>
  );
}

async function PlayAgeContent({ params }: PlayAgePageProps) {
  const { locale, age } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const ageDef = AGES.find((a) => a.id === age);
  if (!ageDef) notFound();

  const t = await getTranslations("Play");
  const items = getActivities()
    .filter((a) => a.age === ageDef.id)
    .map((a) => ({
      slug: a.slug,
      category: a.category,
      icon: a.icon,
      minutes: a.minutes,
      title: pick(locale, a.title.ar, a.title.en) ?? a.slug,
    }));

  const verdict = SCREEN_BY_AGE[ageDef.id];

  return (
    <main className="mx-auto max-w-300 px-5 py-8 md:py-12">
      <Link href="/guides/play" className="inline-flex items-center gap-1.5 text-[14px] text-[#6B645C] hover:text-[#E88D67]">
        <ArrowRight size={16} className="ltr:rotate-180" aria-hidden="true" />
        {t("back")}
      </Link>

      <header
        className="relative mt-4 overflow-hidden rounded-3xl px-6 py-9 text-center md:py-12"
        style={{ backgroundColor: `${ageDef.color}22` }}
      >
        <FloatingShapes />
        <Reveal>
          <div className="relative">
            <h1 className="text-[34px] leading-[1.3] text-[#2B303A] md:text-[52px]">{t(`ages.${ageDef.id}.title`)}</h1>
            <p className="mx-auto mt-2 max-w-140 text-[17px] leading-[1.9] text-[#6B645C]">
              {t(`ages.${ageDef.id}.intro`)}
            </p>
          </div>
        </Reveal>
      </header>

      <div className="mt-7">
        {items.length === 0 ? (
          <p className="rounded-2xl bg-[#F5ECE6] p-7 text-center text-[15px] text-[#6B645C]">{t("underReview")}</p>
        ) : (
          <ActivityExplorer
            ageId={ageDef.id}
            items={items}
            screen={{
              color: SCREEN_COLOR[verdict],
              title: t("screenTitle"),
              tag: t(`screen.${verdict}.tag`),
              text: t(`screen.${verdict}.text`),
            }}
          />
        )}
      </div>
      <p className="mt-7 text-center text-[13px] text-[#6B645C]">{t("disclaimer")}</p>
    </main>
  );
}