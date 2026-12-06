import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Moon, Milk, Bath, Baby } from "lucide-react";
import type { Locale } from "../../i18n/routing";
import { essentials, type EssentialIcon } from "../../data/essentials";
import { pick } from "../../lib/localize";
import { Reveal } from "../ui/reveal";
import { SectionHeading } from "./section-heading";

const ICONS: Record<EssentialIcon, typeof Moon> = { moon: Moon, milk: Milk, bath: Bath, baby: Baby };

export async function EssentialsSection() {
    const t = await getTranslations("Essentials");
    const locale = (await getLocale()) as Locale;

    return (
        <section className="mx-auto max-w-[1200px] px-[20px] py-[40px] md:py-[56px]">
            <Reveal inView>
                <SectionHeading eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
            </Reveal>

            <ul className="mt-[32px] grid gap-[16px] sm:grid-cols-2 lg:grid-cols-4">
                {essentials.map((e, i) => {
                    const Icon = ICONS[e.icon];
                    return (
                        <li key={e.slug}>
                            <Reveal inView delay={i * 0.08} className="h-full">
                                <div className="h-full rounded-[24px] bg-[#F5ECE6] p-[12px]">
                                    <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[18px] bg-[#FDF8F5]">
                                        {e.image ? (
                                            <Image
                                                src={e.image}
                                                alt=""
                                                fill
                                                sizes="(min-width: 1024px) 280px, 50vw"
                                                className="object-cover"
                                            />
                                        ) : (
                                            <Icon size={40} className="text-[#E88D67]" aria-hidden="true" />
                                        )}
                                    </div>
                                    <div className="p-[8px]">
                                        <div className="mt-[8px] flex items-center justify-between gap-[8px]">
                                            <h3 className="text-[17px] font-semibold text-[#2B303A]">
                                                {pick(locale, e.titleAr, e.titleEn)}
                                            </h3>
                                            <span className="shrink-0 rounded-full bg-[#FDF8F5] px-[10px] py-[3px] text-[12px] text-[#6B645C]">
                                                {t("soon")}
                                            </span>
                                        </div>
                                        <p className="mt-[4px] text-[14px] leading-[1.7] text-[#6B645C]">
                                            {pick(locale, e.descAr, e.descEn)}
                                        </p>
                                    </div>
                                </div>
                            </Reveal>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}