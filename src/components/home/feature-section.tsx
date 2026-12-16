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
      className={`flex flex-col items-center gap-10 md:gap-18 ${
        reverse ? "md:flex-row-reverse" : "md:flex-row"
      }`}
    >
      <div className="w-full md:w-1/2">
        <Reveal inView>
          <span className="inline-block rounded-full bg-[#F5ECE6] px-3.5 py-1.5 text-[13px] font-medium text-[#6B645C]">
            {eyebrow}
          </span>
          <h2 className="mt-4 text-[28px] font-bold leading-[1.4] text-[#2B303A] md:text-[40px]">
            {title}
          </h2>
          <p className="mt-3 max-w-120 text-[16px] leading-[1.9] text-[#6B645C]">{desc}</p>
          <Link
            href={href}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2B303A] px-6 py-3 text-[15px] font-semibold text-white transition-transform hover:scale-[1.03]"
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