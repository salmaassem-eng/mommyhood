import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "../../i18n/navigation";
import { GUIDES } from "../../data/guides";
import { GuideTiles, type Tile } from "../guides/guide-tiles";
import { Reveal } from "../ui/reveal";
import { SectionHeading } from "./section-heading";

export async function GuidesStrip() {
  const t = await getTranslations("Guides");
  const h = await getTranslations("HomeGuides");

  const tiles: Tile[] = GUIDES.filter((g) => g.live).map((g) => ({
    ...g,
    title: t(`${g.key}.title`),
    line: t(`${g.key}.line`),
  }));

  return (
    <section className="mx-auto max-w-[1200px] px-[20px] py-[40px] md:py-[72px]">
      <Reveal inView>
        <SectionHeading
          eyebrow={h("eyebrow")}
          title={h("title")}
          subtitle={h("subtitle")}
        />
      </Reveal>

      <div className="mt-[32px]">
        <GuideTiles
          tiles={tiles}
          soon={t("soon")}
          gridClass="grid-cols-2 gap-[16px] md:grid-cols-3 lg:grid-cols-5 lg:gap-[20px]"
        />
      </div>

      <div className="mt-[24px] text-center">
        <Link
          href="/guides"
          className="inline-flex items-center gap-[8px] rounded-full bg-[#2B303A] px-[24px] py-[12px] text-[15px] text-white transition-transform hover:scale-[1.03]"
        >
          {h("cta")}
          <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
