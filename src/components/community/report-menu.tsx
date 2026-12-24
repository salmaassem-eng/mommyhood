"use client";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Flag } from "lucide-react";
import { reportContent } from "../../app/actions/community";

const REASONS = ["medical", "abuse", "spam", "other"] as const;

export function ReportMenu({
  type, id, signedIn, inline = false,
}: { type: "post" | "comment"; id: string; signedIn: boolean; inline?: boolean }) {
  const t = useTranslations("Community");
  const locale = useLocale();
  const [step, setStep] = useState<"idle" | "choose" | "signin" | "done">("idle");

  async function send(reason: (typeof REASONS)[number]) {
    try {
      const res = await reportContent({ type, id, reason });
      setStep(res.ok ? "done" : "idle");
    } catch {
      setStep("idle");
    }
  }

  if (step === "done") return <span className="px-[8px] text-[13px] text-[#7A9E7E]">{t("reported")}</span>;

  if (step === "signin") {
    return (
      <a
        href={`/api/auth/signin?callbackUrl=${encodeURIComponent(`/${locale}/community`)}`}
        className="px-[8px] text-[13px] text-[#E88D67] underline underline-offset-4"
      >
        {t("signInButton")}
      </a>
    );
  }

  if (step === "choose") {
    return (
      <div className={inline ? "flex flex-wrap items-center gap-[6px]" : "flex flex-col gap-[2px] p-[2px]"}>
        <span className="px-[8px] text-[12px] text-[#6B645C]">{t("reportWhy")}</span>
        {REASONS.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => send(r)}
            className="rounded-[8px] px-[8px] py-[6px] text-start text-[13px] text-[#2B303A] hover:bg-[#F5ECE6]"
          >
            {t(`reasons.${r}`)}
          </button>
        ))}
        <button type="button" onClick={() => setStep("idle")} className="px-[8px] py-[4px] text-start text-[12px] text-[#6B645C]">
          {t("cancel")}
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setStep(signedIn ? "choose" : "signin")}
      className={
        inline
          ? "flex items-center gap-[5px] rounded-full px-[8px] py-[3px] text-[13px] transition-colors hover:bg-[#F5ECE6] hover:text-[#D96B6B]"
          : "w-full rounded-[8px] px-[10px] py-[8px] text-start text-[14px] text-[#2B303A] hover:bg-[#F5ECE6]"
      }
    >
      {inline && <Flag size={14} aria-hidden="true" />}
      {t("report")}
    </button>
  );
}