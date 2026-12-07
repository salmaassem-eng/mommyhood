import { getTranslations } from "next-intl/server";
import { Check, X } from "lucide-react";
import { Reveal } from "../ui/reveal";
import { SectionHeading } from "../home/section-heading";

export async function Readiness() {
  const t = await getTranslations("Food");
  const panels = [
    {
      title: t("readyTitle"), Icon: Check, color: "#7A9E7E",
      items: [t("ready1"), t("ready2"), t("ready3")],
    },
    {
      title: t("notReadyTitle"), Icon: X, color: "#D96B6B",
      items: [t("notReady1"), t("notReady2"), t("notReady3")],
    },
  ];

  return (
    <section className="mt-[72px]">
      <Reveal inView>
        <SectionHeading
          eyebrow={t("readinessEyebrow")}
          title={t("readinessTitle")}
          subtitle={t("readinessSubtitle")}
        />
      </Reveal>

      <div className="mt-[32px] grid gap-[16px] md:grid-cols-2">
        {panels.map((p, pi) => (
          <Reveal inView key={p.title} delay={pi * 0.1}>
            <div className="h-full rounded-[28px] p-[24px]" style={{ backgroundColor: `${p.color}14` }}>
              <h3 className="flex items-center gap-[10px] text-[18px] font-semibold text-[#2B303A]">
                <span
                  className="flex h-[32px] w-[32px] items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: p.color }}
                >
                  <p.Icon size={16} aria-hidden="true" />
                </span>
                {p.title}
              </h3>
              <ul className="mt-[16px] space-y-[12px]">
                {p.items.map((text, i) => (
                  <Reveal inView key={text} delay={0.15 + i * 0.1} y={12}>
                    <li className="rounded-[16px] bg-white/70 px-[16px] py-[12px] text-[15px] leading-[1.8] text-[#2B303A]">
                      {text}
                    </li>
                  </Reveal>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>

      <p className="mx-auto mt-[24px] max-w-[640px] text-center text-[14px] leading-[1.9] text-[#6B645C]">
        {t("readinessNote")}
      </p>
    </section>
  );
}
