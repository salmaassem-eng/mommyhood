"use client";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations("Common");
  const pathname = usePathname();
  const router = useRouter();
  const next = locale === "ar" ? "en" : "ar";

  return (
    <button
      onClick={() => router.replace(pathname, { locale: next })}
      className="rounded-[12px] border-[1px] border-[#E88D67] px-[16px] py-[8px] text-[#2B303A] transition-colors hover:bg-[#F5ECE6]"
    >
      {t("switchLanguage")}
    </button>
  );
}