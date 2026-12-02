import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../i18n/routing";
import { getStages } from "../../db/queries";
import { pick } from "../../lib/localize";
import { LanguageSwitcher } from "../../components/layout/language-switcher";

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
    <main className="mx-auto max-w-[960px] px-[20px] py-[40px]">
      <div className="flex items-center justify-between">
        <h1 className="text-[32px] font-bold">{t("title")}</h1>
        <LanguageSwitcher />
      </div>
      <p className="mt-[8px] text-[#6B645C]">{t("subtitle")}</p>

      <h2 className="mt-[32px] text-[20px] font-semibold">{t("stagesHeading")}</h2>
      <ul className="mt-[16px] grid gap-[16px] sm:grid-cols-2">
        {stages.map((s) => (
          <li key={s.id} className="rounded-[24px] bg-[#F5ECE6] p-[20px]">
            <h3 className="text-[18px] font-semibold">
              {pick(locale, s.titleAr, s.titleEn)}
            </h3>
            <p className="mt-[4px] text-[14px] text-[#6B645C]">
              {pick(locale, s.descriptionAr, s.descriptionEn)}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}