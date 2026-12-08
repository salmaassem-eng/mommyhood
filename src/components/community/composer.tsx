"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { EyeOff } from "lucide-react";

export function Composer({ name }: { name: string }) {
  const t = useTranslations("Community");
  const [text, setText] = useState("");
  const [anon, setAnon] = useState(false);
  const [note, setNote] = useState(false);

  return (
    <div className="rounded-[24px] bg-white p-[16px] shadow-[0_8px_24px_rgba(43,48,58,0.05)]">
      <div className="flex gap-[12px]">
        <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-[#7A9E7E] text-[16px] font-bold text-white">
          {name.trim().charAt(0).toUpperCase() || "؟"}
        </span>
        <textarea
          dir="auto"
          value={text}
          onChange={(e) => { setText(e.target.value); setNote(false); }}
          rows={2}
          placeholder={t("composerPlaceholder")}
          className="w-full resize-none bg-transparent text-[15px] leading-[1.8] text-[#2B303A] outline-none placeholder:text-[#6B645C]"
        />
      </div>
      <div className="mt-[12px] flex items-center justify-between">
        <button
          type="button"
          onClick={() => setAnon((a) => !a)}
          aria-pressed={anon}
          className={`flex items-center gap-[6px] rounded-full px-[12px] py-[6px] text-[13px] transition-colors ${
            anon ? "bg-[#2B303A] text-white" : "bg-[#F5ECE6] text-[#6B645C]"
          }`}
        >
          <EyeOff size={14} aria-hidden="true" />
          {t("anonymous")}
        </button>
        <button
          type="button"
          disabled={!text.trim()}
          onClick={() => setNote(true)}
          className="rounded-full bg-[#E88D67] px-[24px] py-[8px] text-[14px] font-semibold text-white transition-opacity disabled:opacity-50"
        >
          {t("post")}
        </button>
      </div>
      {note && <p className="mt-[10px] text-[13px] text-[#6B645C]">{t("soon")}</p>}
    </div>
  );
}