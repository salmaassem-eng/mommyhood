import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../i18n/routing";
import { getStages } from "../../db/queries";
import { pick } from "../../lib/localize";
import { Hero } from "../../components/home/hero";
import { Link } from "../../i18n/navigation";

export default async function HomePage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    if (!hasLocale(routing.locales, locale)) notFound();
    setRequestLocale(locale);

    const t = await getTranslations("Home");
    const stages = await getStages();

    return (
        <main>
            <Hero />
            <section className="mx-auto max-w-[1200px] px-[20px] pb-[64px]">
                <h2 className="text-[24px] font-semibold text-[#2B303A]">{t("stagesHeading")}</h2>
                <ul className="mt-[16px] grid gap-[16px] sm:grid-cols-2">
                    {stages.map((s) => (
                        <li key={s.id}>
                            <Link
                                href={`/stages/${s.slug}`}
                                className="block rounded-[24px] bg-[#F5ECE6] p-[20px] transition-transform hover:-translate-y-[2px]"
                            >
                                <h3 className="text-[18px] font-semibold text-[#2B303A]">
                                    {pick(locale, s.titleAr, s.titleEn)}
                                </h3>
                                <p className="mt-[4px] text-[14px] text-[#6B645C]">
                                    {pick(locale, s.descriptionAr, s.descriptionEn)}
                                </p>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>
        </main>
    );
}