import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../../i18n/routing";
import { Reveal } from "../../../components/ui/reveal";
import { PlayScene } from "../../../components/guides/play-scene";
import { FloatingShapes } from "../../../components/guides/floating-shapes";
import { GuideTiles, type Tile } from "../../../components/guides/guide-tiles";

const GUIDES: Pick<Tile, "key" | "href" | "live" | "color">[] = [
    { key: "food", href: "/guides/food", live: true, color: "#7A9E7E" },
    { key: "play", href: "/guides/play", live: true, color: "#E88D67" },
    { key: "sleep", href: "/planners/sleep", live: true, color: "#8FA6D6" },
    { key: "weaning", href: "/guides/weaning", live: true, color: "#6FBFD1" },
    { key: "firstAid", href: "/guides/first-aid", live: false, color: "#D96B6B" },
    { key: "teething", href: "/guides/teething", live: false, color: "#F2C14E" },
];

export default async function GuidesPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    if (!hasLocale(routing.locales, locale)) notFound();
    setRequestLocale(locale);

    const t = await getTranslations("Guides");
    const tiles: Tile[] = GUIDES.map((g) => ({
        ...g,
        title: t(`${g.key}.title`),
        line: t(`${g.key}.line`),
    }));

    return (
        <main className="mx-auto max-w-300 px-5 py-8 md:py-12">
            <section className="relative overflow-hidden rounded-3xl bg-[#F5ECE6] px-6 py-8 md:px-14 md:py-10">
                <FloatingShapes />
                <div className="relative grid items-center gap-6 md:grid-cols-2">
                    <Reveal>
                        <span className="inline-block rounded-full bg-white/70 px-3.5 py-1.5 text-[13px] font-medium text-[#6B645C]">
                            {t("eyebrow")}
                        </span>
                        <h1 className="mt-4 text-[36px] leading-[1.3] text-[#2B303A] md:text-[56px]">{t("title")}</h1>
                        <p className="mt-2 text-[18px] text-[#6B645C]">{t("subtitle")}</p>
                    </Reveal>
                    <Reveal delay={0.15}>
                        <PlayScene className="mx-auto w-full max-w-130" />
                    </Reveal>
                </div>
            </section>

            <div className="mt-10">
                <GuideTiles tiles={tiles} soon={t("soon")} />
            </div>
        </main>
    );
}