import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../../../i18n/routing";
import { AGES } from "../../../../data/play";
import { SCREEN_COLOR } from "../../../../components/play/play-meta";
import { AgeBento } from "../../../../components/play/age-bento";
import { FloatingShapes } from "../../../../components/guides/floating-shapes";
import { Reveal } from "../../../../components/ui/reveal";

const AREA: Record<string, string> = {
  b0: "md:col-span-3 md:row-span-2",
  b3: "md:col-span-3",
  b6: "md:col-span-3",
  b12: "md:col-span-4",
  b24: "md:col-span-2",
};

export default async function PlayHubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Play");
  const cards = AGES.map((a) => ({
    id: a.id,
    href: `/guides/play/${a.id}`,
    title: t(`ages.${a.id}.title`),
    line: t(`ages.${a.id}.line`),
    color: a.color,
    icon: a.icon,
    area: AREA[a.id],
  }));

  return (
    <main className="mx-auto max-w-[1200px] px-[20px] py-[32px] md:py-[48px]">
      <header className="relative overflow-hidden rounded-[24px] bg-[#E88D67]/15 px-[24px] py-[36px] text-center md:py-[48px]">
        <FloatingShapes />
        <Reveal>
          <div className="relative">
            <span className="inline-block rounded-full bg-white/70 px-[14px] py-[6px] text-[13px] text-[#6B645C]">
              {t("eyebrow")}
            </span>
            <h1 className="mt-[14px] text-[36px] leading-[1.3] text-[#2B303A] md:text-[56px]">{t("title")}</h1>
            <p className="mt-[6px] text-[17px] text-[#6B645C]">{t("subtitle")}</p>
          </div>
        </Reveal>
      </header>

      <div className="mt-[32px]">
        <AgeBento
          cards={cards}
          screen={{
            title: t("screenHub.title"),
            source: t("screenHub.source"),
            pills: [
              { label: t("screenHub.p1"), color: SCREEN_COLOR.none },
              { label: t("screenHub.p2"), color: SCREEN_COLOR.avoid },
              { label: t("screenHub.p3"), color: SCREEN_COLOR.limited },
            ],
          }}
        />
      </div>
      <p className="mt-[24px] text-center text-[13px] text-[#6B645C]">{t("disclaimer")}</p>
    </main>
  );
}