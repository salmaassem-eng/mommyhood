import { getTranslations } from "next-intl/server";
import { Link } from "../../i18n/navigation";
import { Reveal } from "../ui/reveal";
import { FloatingHearts } from "./floating-hearts";

export async function FinalCta() {
  const t = await getTranslations("FinalCta");
  return (
    <section className="mx-auto max-w-[1200px] px-[20px] py-[40px] md:py-[72px]">
      <Reveal inView>
        <div className="relative overflow-hidden rounded-[40px] bg-[linear-gradient(135deg,#E88D67_0%,#F2B49A_100%)] px-[24px] py-[56px] text-center md:py-[88px]">
          <FloatingHearts />
          <div className="relative">
            <h2 className="mx-auto max-w-[680px] text-[28px] font-bold leading-[1.4] text-white md:text-[44px]">
              {t("title")}
            </h2>
            <p className="mx-auto mt-[12px] max-w-[520px] text-[16px] leading-[1.9] text-white/90">
              {t("subtitle")}
            </p>
            <Link
              href="/community"
              className="mt-[28px] inline-block rounded-full bg-white px-[32px] py-[14px] text-[15px] font-semibold text-[#2B303A] transition-transform hover:scale-[1.04]"
            >
              {t("cta")}
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}