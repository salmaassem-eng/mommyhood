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
        <section className="mx-auto max-w-300 px-5 py-10 md:py-14">
            <Reveal inView>
                <SectionHeading eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
            </Reveal>

            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {essentials.map((e, i) => {
                    const Icon = ICONS[e.icon];
                    return (
                        <li key={e.slug}>
                            <Reveal inView delay={i * 0.08} className="h-full">
                                <div className="h-full rounded-2xl bg-[#F5ECE6] p-3">
                                    <div className="relative flex aspect-4/3 items-center justify-center overflow-hidden rounded-xl bg-[#FDF8F5]">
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
                                    <div className="p-2">
                                        <div className="mt-2 flex items-center justify-between gap-2">
                                            <h3 className="text-[17px] font-semibold text-[#2B303A]">
                                                {pick(locale, e.titleAr, e.titleEn)}
                                            </h3>
                                            <span className="shrink-0 rounded-full bg-[#FDF8F5] px-2.5 py-0.75 text-[12px] text-[#6B645C]">
                                                {t("soon")}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-[14px] leading-[1.7] text-[#6B645C]">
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