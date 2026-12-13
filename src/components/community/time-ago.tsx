"use client";
import { useEffect, useState } from "react";
import { useLocale } from "next-intl";

export function TimeAgo({ iso }: { iso: string }) {
  const locale = useLocale();
  const tag = locale === "ar" ? "ar-EG" : "en-US";
  // أول عرض بتاريخ ثابت (نفس السيرفر)، وبعدها بيتحوّل لـ "من 3 ساعات"
  const [text, setText] = useState(() =>
    new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(iso)),
  );

  useEffect(() => {
    const sec = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
    const rtf = new Intl.RelativeTimeFormat(tag, { numeric: "auto" });
    if (sec < 60) setText(rtf.format(0, "second"));
    else if (sec < 3600) setText(rtf.format(-Math.floor(sec / 60), "minute"));
    else if (sec < 86400) setText(rtf.format(-Math.floor(sec / 3600), "hour"));
    else if (sec < 7 * 86400) setText(rtf.format(-Math.floor(sec / 86400), "day"));
  }, [iso, tag]);

  return <time dateTime={iso} suppressHydrationWarning>{text}</time>;
}