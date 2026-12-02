// choose en / ar form db

import type { Locale } from "../i18n/routing";

/** بيرجّع عمود اللغة الحالية، ولو فاضي بيرجع اللغة التانية بدل ما الصفحة تظهر فاضية */
export function pick<T>(
  locale: Locale,
  ar: T | null | undefined,
  en: T | null | undefined,
): T | null {
  const primary = locale === "ar" ? ar : en;
  const fallback = locale === "ar" ? en : ar;
  return primary ?? fallback ?? null;
}