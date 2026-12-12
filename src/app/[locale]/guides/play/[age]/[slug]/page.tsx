import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, ShieldAlert } from "lucide-react";
import { routing } from "../../../../../../i18n/routing";
import { Link } from "../../../../../../i18n/navigation";
import { AGES, allActivityParams, getActivities, getActivity } from "../../../../../../data/play";
import { pick } from "../../../../../../lib/localize";
import { CATEGORY_COLOR, PLAY_ICONS } from "../../../../../../components/play/play-meta";
import { Reveal } from "../../../../../../components/ui/reveal";
import { SmartImage } from "../../../../../../components/ui/smart-image";
import { IconBubble } from "../../../../../../components/ui/icon-bubble";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    allActivityParams().map((p) => ({ locale, ...p })),
  );
}

export default async function ActivityPage({
  params,
}: {
  params: Promise<{ locale: string; age: string; slug: string }>;
}) {
  const { locale, age, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const act = getActivity(slug);
  if (!act || act.age !== age) notFound();

  const t = await getTranslations("Play");
  const color = CATEGORY_COLOR[act.category];
  const Icon = PLAY_ICONS[act.icon];
  const title = pick(locale, act.title.ar, act.title.en) ?? act.slug;
  const ageColor = AGES.find((a) => a.id === act.age)?.color ?? color;

  const related = getActivities()
    .filter((a) => a.age === act.age && a.slug !== act.slug)
    .slice(0, 3);

  return (
    <main className="mx-auto max-w-[1000px] px-[20px] py-[32px] md:py-[48px]">
      <Link href={`/guides/play/${act.age}`} className="inline-flex items-center gap-[6px] text-[14px] text-[#6B645C] hover:text-[#E88D67]">
        <ArrowRight size={16} className="ltr:rotate-180" aria-hidden="true" />
        {t(`ages.${act.age}.title`)}
      </Link>

      <Reveal>
        <div className="relative mt-[16px] aspect-[16/9] overflow-hidden rounded-[36px]" style={{ backgroundColor: `${color}26` }}>
          <SmartImage
            src={`/images/play/${act.slug}.jpg`}
            alt={title}
            fallback={<IconBubble color={color}><Icon size={44} aria-hidden="true" /></IconBubble>}
          />
        </div>
      </Reveal>

      <Reveal delay={0.1}>
        <h1 className="mt-[24px] text-[34px] leading-[1.3] text-[#2B303A] md:text-[48px]">{title}</h1>
        <p className="mt-[6px] text-[17px] text-[#6B645C]">{pick(locale, act.desc.ar, act.desc.en)}</p>
        <div className="mt-[14px] flex flex-wrap gap-[8px] text-[13px]">
          <span className="rounded-full px-[12px] py-[5px] text-white" style={{ backgroundColor: color }}>
            {t(`categories.${act.category}`)}
          </span>
          <span className="flex items-center gap-[4px] rounded-full bg-[#F5ECE6] px-[12px] py-[5px] text-[#2B303A]">
            <Clock size={13} aria-hidden="true" />
            {t("minutes", { count: act.minutes })}
          </span>
          <span className="rounded-full px-[12px] py-[5px] text-white" style={{ backgroundColor: ageColor }}>
            {t(`ages.${act.age}.title`)}
          </span>
        </div>
      </Reveal>

      {act.safety && (
        <Reveal inView>
          <div className="mt-[24px] flex items-start gap-[12px] rounded-[20px] bg-[#D96B6B]/10 p-[16px] text-[#2B303A]">
            <ShieldAlert size={20} className="mt-[2px] shrink-0 text-[#D96B6B]" aria-hidden="true" />
            <p className="text-[14px] leading-[1.8]">
              <span className="font-bold">{t("safety")}: </span>
              {pick(locale, act.safety.ar, act.safety.en)}
            </p>
          </div>
        </Reveal>
      )}

      <section className="mt-[36px] grid gap-[24px] md:grid-cols-2">
        <Reveal inView>
          <h2 className="text-[22px] text-[#2B303A]">{t("materials")}</h2>
          <ul className="mt-[10px] flex flex-wrap gap-[8px]">
            {act.materials.map((m, i) => (
              <li key={i} className="rounded-full bg-[#F5ECE6] px-[14px] py-[8px] text-[14px] text-[#2B303A]">
                {pick(locale, m.ar, m.en)}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal inView delay={0.1}>
          <h2 className="text-[22px] text-[#2B303A]">{t("skills")}</h2>
          <ul className="mt-[10px] flex flex-wrap gap-[8px]">
            {act.skills.map((s, i) => (
              <li key={i} className="rounded-full px-[14px] py-[8px] text-[14px] text-white" style={{ backgroundColor: color }}>
                {pick(locale, s.ar, s.en)}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="mt-[48px]">
        <Reveal inView>
          <h2 className="text-[28px] text-[#2B303A] md:text-[36px]">{t("steps")}</h2>
        </Reveal>

        {act.video && (
          <Reveal inView>
            <video
              controls
              playsInline
              preload="metadata"
              src={act.video}
              className="mt-[20px] w-full rounded-[28px] bg-[#2B303A]"
            />
          </Reveal>
        )}

        <ol className="mt-[20px] space-y-[20px]">
          {act.steps.map((s, i) => (
            <li key={i}>
              <Reveal inView delay={0.05}>
                <div className="flex flex-col gap-[16px] overflow-hidden rounded-[28px] bg-white p-[16px] shadow-[0_8px_24px_rgba(43,48,58,0.08)] sm:flex-row sm:items-center">
                  <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[20px] sm:w-[260px]" style={{ backgroundColor: `${color}1F` }}>
                    <SmartImage
                      src={`/images/play/${act.slug}-${i + 1}.jpg`}
                      alt=""
                      fallback={<IconBubble color={color}><Icon size={30} aria-hidden="true" /></IconBubble>}
                    />
                    <span className="absolute start-[10px] top-[10px] flex h-[34px] w-[34px] items-center justify-center rounded-full text-[16px] text-white" style={{ backgroundColor: color }}>
                      {i + 1}
                    </span>
                  </div>
                  <p className="text-[18px] leading-[1.9] text-[#2B303A]">{pick(locale, s.ar, s.en)}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {related.length > 0 && (
        <section className="mt-[56px]">
          <Reveal inView>
            <h2 className="text-[24px] text-[#2B303A]">{t("related")}</h2>
          </Reveal>
          <ul className="mt-[16px] grid grid-cols-1 gap-[12px] sm:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/guides/play/${r.age}/${r.slug}`}
                  className="flex items-center justify-between gap-[8px] rounded-[20px] bg-[#F5ECE6] px-[16px] py-[14px] text-[15px] text-[#2B303A] transition-transform hover:-translate-y-[3px]"
                >
                  {pick(locale, r.title.ar, r.title.en)}
                  <ArrowRight size={16} className="shrink-0 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-[40px] text-center text-[13px] text-[#6B645C]">{t("disclaimer")}</p>
    </main>
  );
}