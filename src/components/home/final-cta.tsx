import { getTranslations } from "next-intl/server";
import { Link } from "../../i18n/navigation";
import { Reveal } from "../ui/reveal";
import { FloatingHearts } from "./floating-hearts";

export async function FinalCta() {
  const t = await getTranslations("FinalCta");
  return (
    <section className="mx-auto max-w-300 px-5 py-10 md:py-18">
      <Reveal inView>
        <div className="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#E88D67_0%,#F2B49A_100%)] px-6 py-14 text-center md:py-22">
          <FloatingHearts />
          <div className="relative">
            <h2 className="mx-auto max-w-170 text-[28px] font-bold leading-[1.4] text-white md:text-[44px]">
              {t("title")}
            </h2>
            <p className="mx-auto mt-3 max-w-130 text-[16px] leading-[1.9] text-white/90">
              {t("subtitle")}
            </p>
            <Link
              href="/community"
              className="mt-7 inline-block rounded-full bg-white px-8 py-3.5 text-[15px] font-semibold text-[#2B303A] transition-transform hover:scale-[1.04]"
            >
              {t("cta")}
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}