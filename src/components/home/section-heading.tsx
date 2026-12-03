export function SectionHeading({
  eyebrow, title, subtitle,
}: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div className="mx-auto max-w-[680px] text-center">
      <span className="inline-block rounded-full bg-[#F5ECE6] px-[14px] py-[6px] text-[13px] font-medium text-[#6B645C]">
        {eyebrow}
      </span>
      <h2 className="mt-[16px] text-[28px] font-bold leading-[1.4] text-[#2B303A] md:text-[40px]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-[12px] text-[16px] leading-[1.9] text-[#6B645C]">{subtitle}</p>
      )}
    </div>
  );
}