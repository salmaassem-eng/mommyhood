import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "../../i18n/navigation";
import { Reveal } from "../ui/reveal";

export function FeatureSection({
  eyebrow, title, desc, cta, href, reverse = false, children,
}: {
  eyebrow: string; title: string; desc: string; cta: string; href: string;
  reverse?: boolean; children: ReactNode;
}) {
  return (
    <div
      className={`flex flex-col items-center gap-[40px] md:gap-[72px] ${
        reverse ? "md:flex-row-reverse" : "md:flex-row"
      }`}
    >
      <div className="w-full md:w-1/2">
        <Reveal inView>
          <span className="inline-block rounded-full bg-[#F5ECE6] px-[14px] py-[6px] text-[13px] font-medium text-[#6B645C]">
            {eyebrow}
          </span>
          <h2 className="mt-[16px] text-[28px] font-bold leading-[1.4] text-[#2B303A] md:text-[40px]">
            {title}
          </h2>
          <p className="mt-[12px] max-w-[480px] text-[16px] leading-[1.9] text-[#6B645C]">{desc}</p>
          <Link
            href={href}
            className="mt-[24px] inline-flex items-center gap-[8px] rounded-full bg-[#2B303A] px-[24px] py-[12px] text-[15px] font-semibold text-white transition-transform hover:scale-[1.03]"
          >
            {cta}
            <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
      <div className="w-full md:w-1/2">
        <Reveal inView delay={0.1}>{children}</Reveal>
      </div>
    </div>
  );
}