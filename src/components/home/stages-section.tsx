import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Baby } from "lucide-react";
import { Link } from "../../i18n/navigation";
import type { Locale } from "../../i18n/routing";
import { getStages } from "../../db/queries";
import { stageImages } from "../../data/stage-images";
import { pick } from "../../lib/localize";
import { Reveal } from "../ui/reveal";
import { SectionHeading } from "./section-heading";

export async function StagesSection() {
    const t = await getTranslations("StagesSection");
    const locale = (await getLocale()) as Locale;
    const stages = await getStages();

    return (
        <section className="mx-auto max-w-300 px-5 py-10 md:py-14">
            <Reveal inView>
                <SectionHeading eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
            </Reveal>

            <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stages.map((s, i) => {
                    const img = stageImages[s.slug] ?? null;
                    return (
                        <li key={s.id}>
                            <Reveal inView delay={i * 0.08}>
                                <Link href={`/stages/${s.slug}`} className="group block">
                                    <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#F5ECE6]">
                                        {img ? (
                                            <Image
                                                src={img}
                                                alt={pick(locale, s.titleAr, s.titleEn) ?? ""}
                                                fill
                                                sizes="(min-width: 1024px) 220px, 50vw"
                                                className="object-cover transition-transform duration-[500ms] group-hover:scale-[1.04]"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center">
                                                <Baby size={44} className="text-[#E88D67]/70" aria-hidden="true" />
                                            </div>
                                        )}
                                    </div>
                                    <h3 className="mt-3 text-[17px] font-semibold text-[#2B303A] transition-colors group-hover:text-[#E88D67]">
                                        {pick(locale, s.titleAr, s.titleEn)}
                                    </h3>
                                    <p className="mt-0.5 text-[13px] leading-[1.6] text-[#6B645C]">
                                        {pick(locale, s.descriptionAr, s.descriptionEn)}
                                    </p>
                                </Link>
                            </Reveal>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}