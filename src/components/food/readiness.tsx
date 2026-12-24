import { getTranslations } from "next-intl/server";
import {
  Ban,
  Baby,
  CalendarX,
  Check,
  Eye,
  Hourglass,
  Utensils,
  X,
} from "lucide-react";
import { Reveal } from "../ui/reveal";
import { SmartImage } from "../ui/smart-image";
import { IconBubble } from "../ui/icon-bubble";

export async function Readiness() {
  const t = await getTranslations("Food");

  const groups = [
    {
      title: t("readyTitle"),
      color: "#7A9E7E",
      HeadIcon: Check,
      tiles: [
        { key: "ready1", Icon: Baby },
        { key: "ready2", Icon: Eye },
        { key: "ready3", Icon: Utensils },
      ],
    },
    {
      title: t("notReadyTitle"),
      color: "#D96B6B",
      HeadIcon: X,
      tiles: [
        { key: "notReady1", Icon: Ban },
        { key: "notReady2", Icon: Hourglass },
        { key: "notReady3", Icon: CalendarX },
      ],
    },
  ];

  return (
    <section className="mt-10">
      <Reveal inView>
        <h2 className="text-[28px] text-[#2B303A] md:text-[40px]">
          {t("readinessTitle")}
        </h2>
        <p className="mt-1 text-[16px] text-[#6B645C]">{t("readinessSub")}</p>
      </Reveal>

      <div className="mt-6 space-y-7">
        {groups.map((g, gi) => (
          <div key={g.title}>
            <Reveal inView delay={gi * 0.1}>
              <span
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[15px] text-white"
                style={{ backgroundColor: g.color }}
              >
                <g.HeadIcon size={16} aria-hidden="true" />
                {g.title}
              </span>
            </Reveal>
            <ul className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {g.tiles.map(({ key, Icon }, i) => (
                <li key={key}>
                  <Reveal inView delay={0.1 + i * 0.12}>
                    <div className="overflow-hidden rounded-2xl bg-white shadow-[0_8px_24px_rgba(43,48,58,0.08)]">
                      <div
                        className="relative aspect-4/3"
                        style={{ backgroundColor: `${g.color}1F` }}
                      >
                        <SmartImage
                          priority={gi === 0}
                          src={`/images/readiness/${key}.jpg`}
                          alt={t(key)}
                          fallback={
                            <IconBubble color={g.color}>
                              <Icon size={34} aria-hidden="true" />
                            </IconBubble>
                          }
                        />
                      </div>
                      <p className="px-3.5 py-3 text-center text-[15px] text-[#2B303A]">
                        {t(key)}
                      </p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="mt-5 text-[13px] text-[#6B645C]">{t("readinessNote")}</p>
    </section>
  );
}
