import { getTranslations } from "next-intl/server";
import { Link } from "../../i18n/navigation";
import { Reveal } from "../ui/reveal";
import { HeroImage } from "./hero-image";
import { HeroFloatingHighlights, HeroHighlightsRow } from "./hero-highlights";

export async function Hero() {
  const t = await getTranslations("Hero");
  const items = [
    { icon: "heart", text: t("highlight1") },
    { icon: "users", text: t("highlight2") },
    { icon: "check", text: t("highlight3") },
  ] as const;

  return (
    <section className="relative isolate flex min-h-[calc(100svh-56px)] md:min-h-[calc(100svh-72px)] items-center justify-center overflow-hidden">
      <HeroImage alt={t("imageAlt")} />

      {/* طبقة غامقة خفيفة عشان النص يتقري فوق أي جزء من الصورة */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(43,48,58,0.55)_0%,rgba(43,48,58,0.35)_45%,rgba(43,48,58,0.65)_100%)]" />

      {/* الشرايح العايمة (شاشات كبيرة) */}
      <HeroFloatingHighlights items={[...items]} />

      <div className="relative z-10 mx-auto flex w-full max-w-300 flex-col items-center px-5 py-16 text-center">
        <Reveal>
          <span className="inline-block rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-[13px] font-medium text-white backdrop-blur-md">
            {t("eyebrow")}
          </span>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="mx-auto mt-4 max-w-205 text-[40px] font-bold leading-[1.3] text-white md:text-[64px]">
            {t("title")}
          </h1>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mx-auto mt-4 max-w-150 text-[16px] leading-[1.9] text-white/85 md:text-[19px]">
            {t("subtitle")}
          </p>
        </Reveal>
        <Reveal delay={0.24}>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/planners/sleep"
              className="rounded-full bg-[#E88D67] px-7 py-3 text-[15px] font-semibold text-white transition-transform hover:scale-[1.03]"
            >
              {t("ctaPrimary")}
            </Link>
            <Link
              href="/community"
              className="rounded-full bg-white px-7 py-3 text-[15px] font-semibold text-[#2B303A] transition-transform hover:scale-[1.03]"
            >
              {t("ctaSecondary")}
            </Link>
          </div>
        </Reveal>

        {/* الصف (شاشات أصغر) */}
        <HeroHighlightsRow items={[...items]} />
      </div>
    </section>
  );
}