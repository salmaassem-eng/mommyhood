"use client";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { LIMITS } from "../../lib/community-types";
import { updateNickname } from "../../app/actions/community";

export function NicknameForm({ initial, placeholder }: { initial: string; placeholder: string }) {
  const t = useTranslations("Profile");
  const [value, setValue] = useState(initial);
  const [state, setState] = useState<"idle" | "saved" | "error">("idle");
  const [pending, startTransition] = useTransition();

  function save() {
    startTransition(async () => {
      try {
        const res = await updateNickname(value);
        setState(res.ok ? "saved" : "error");
      } catch {
        setState("error");
      }
    });
  }

  return (
    <div>
      <label className="text-[14px] text-[#6B645C]" htmlFor="nick">{t("nameLabel")}</label>
      <div className="mt-1.5 flex flex-wrap gap-2">
        <input
          id="nick"
          dir="auto"
          value={value}
          maxLength={LIMITS.nickname}
          onChange={(e) => { setValue(e.target.value); setState("idle"); }}
          placeholder={placeholder}
          className="min-w-50 flex-1 rounded-full border border-[#F5ECE6] bg-white px-4 py-2.5 text-[15px] outline-none focus:border-[#E88D67]"
        />
        <button
          type="button"
          disabled={pending || value.trim().length < 2}
          onClick={save}
          className="rounded-full bg-[#E88D67] px-6 py-2.5 text-[14px] text-white disabled:opacity-50"
        >
          {state === "saved" ? t("nameSaved") : t("nameSave")}
        </button>
      </div>
      <p className="mt-1.5 text-[12px] text-[#6B645C]">{t("nameHelp")}</p>
      {state === "error" && <p className="mt-1 text-[13px] text-[#D96B6B]">{t("nameError")}</p>}
    </div>
  );
}