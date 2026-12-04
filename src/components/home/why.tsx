import { getTranslations } from "next-intl/server";
import { Users, BookOpen, Sparkles, Footprints } from "lucide-react";
import { Link } from "../../i18n/navigation";
import { Reveal } from "../ui/reveal";
import { SectionHeading } from "./section-heading";

const ITEMS = [
    { key: "c1", Icon: Users },
    { key: "c2", Icon: BookOpen },
    { key: "c3", Icon: Sparkles },
    { key: "c4", Icon: Footprints },
] as const;

export async function WhyKhota() {
    const t = await getTranslations("Why");
    return (
        <section className="mx-auto max-w-[1200px] px-[20px] py-[40px] md:py-[56px]">
            <Reveal inView>
                <SectionHeading eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
            </Reveal>

            <ul className="mt-[32px] grid gap-[16px] sm:grid-cols-2 lg:grid-cols-4">
                {ITEMS.map(({ key, Icon }, i) => (
                    <li key={key}>
                        <Reveal inView delay={i * 0.08} className="h-full">
                            <div className="h-full rounded-[24px] border-[1px] border-[#F5ECE6] bg-[#FFFFFF] p-[24px]">
                                <span className="flex h-[48px] w-[48px] items-center justify-center rounded-[16px] bg-[#F5ECE6] text-[#E88D67]">
                                    <Icon size={22} aria-hidden="true" />
                                </span>
                                <h3 className="mt-[16px] text-[18px] font-semibold text-[#2B303A]">{t(`${key}Title`)}</h3>
                                <p className="mt-[6px] text-[14px] leading-[1.8] text-[#6B645C]">{t(`${key}Desc`)}</p>
                            </div>
                        </Reveal>
                    </li>
                ))}
            </ul>

            <div className="mt-[32px] text-center">
                <Link
                    href="/community"
                    className="inline-block rounded-full bg-[#E88D67] px-[28px] py-[12px] text-[15px] font-semibold text-white transition-transform hover:scale-[1.03]"
                >
                    {t("cta")}
                </Link>
            </div>
        </section>
    );
}