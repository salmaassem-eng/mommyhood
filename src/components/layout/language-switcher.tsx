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
      className="rounded-xl border border-[#E88D67] px-4 py-2 text-[#2B303A] transition-colors hover:bg-[#F5ECE6]"
    >
      {t("switchLanguage")}
    </button>
  );
}