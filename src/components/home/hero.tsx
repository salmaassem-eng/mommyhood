import { getTranslations } from "next-intl/server";
import { Link } from "../../i18n/navigation";
import { Reveal } from "../ui/reveal";
import { HeroImage } from "./hero-image";
import { HeroHighlights } from "./hero-highlights";

export async function Hero() {
  const t = await getTranslations("Hero");
  return (
    <section className="mx-auto max-w-[1200px] px-[20px] pt-[48px] pb-[64px] md:pt-[72px]">
      <div className="mx-auto max-w-[760px] text-center">
        <Reveal>
          <span className="inline-block rounded-full bg-[#F5ECE6] px-[14px] py-[6px] text-[13px] font-medium text-[#6B645C]">
            {t("eyebrow")}
          </span>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="mt-[16px] text-[36px] font-bold leading-[1.3] text-[#2B303A] md:text-[56px]">
            {t("title")}
          </h1>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mx-auto mt-[16px] max-w-[560px] text-[16px] leading-[1.9] text-[#6B645C] md:text-[18px]">
            {t("subtitle")}
          </p>
        </Reveal>
        <Reveal delay={0.24}>
          <div className="mt-[28px] flex flex-wrap justify-center gap-[12px]">
            <Link
              href="/planners/sleep"
              className="rounded-full bg-[#E88D67] px-[28px] py-[12px] text-[15px] font-semibold text-white transition-transform hover:scale-[1.03]"
            >
              {t("ctaPrimary")}
            </Link>
            <Link
              href="/community"
              className="rounded-full bg-[#2B303A] px-[28px] py-[12px] text-[15px] font-semibold text-white transition-transform hover:scale-[1.03]"
            >
              {t("ctaSecondary")}
            </Link>
          </div>
        </Reveal>
      </div>

      <div className="mt-[48px]">
        <HeroImage alt={t("imageAlt")} />
      </div>

      <HeroHighlights
        items={[
          { icon: "heart", text: t("highlight1") },
          { icon: "users", text: t("highlight2") },
          { icon: "check", text: t("highlight3") },
        ]}
      />
    </section>
  );
}