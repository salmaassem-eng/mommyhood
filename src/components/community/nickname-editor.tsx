"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Check, Pencil, X } from "lucide-react";
import { updateNickname } from "../../app/actions/community";
import { LIMITS } from "../../lib/community-types";

export function NicknameEditor({
  initial, displayName, placeholder,
}: { initial: string; displayName: string; placeholder: string }) {
  const t = useTranslations("Profile");
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(initial);
  const [shown, setShown] = useState(displayName);
  const [error, setError] = useState(false);
  const [pending, start] = useTransition();

  const trimmed = value.trim();
  // فاضي = ترجعي لأول اسم من حساب جوجل
  const valid = trimmed === "" || (trimmed.length >= 2 && trimmed.length <= LIMITS.nickname);

  function save() {
    if (!valid || pending) return;
    setError(false);
    start(async () => {
      try {
        const res = await updateNickname(trimmed);
        if (res.ok) {
          setShown(trimmed || displayName);
          setEditing(false);
          router.refresh();
        } else {
          setError(true);
        }
      } catch {
        setError(true);
      }
    });
  }

  function cancel() {
    setValue(initial);
    setError(false);
    setEditing(false);
  }

  if (!editing) {
    return (
      <div className="flex min-w-0 flex-1 items-center gap-[8px]">
        <h1 className="truncate text-[28px] leading-[1.3] text-[#2B303A]">{shown}</h1>
        <button
          type="button"
          onClick={() => setEditing(true)}
          aria-label={t("nameEdit")}
          title={t("nameEdit")}
          className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-[#6B645C] transition-colors hover:bg-white hover:text-[#E88D67]"
        >
          <Pencil size={16} aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-[8px]">
        <input
          autoFocus
          dir="auto"
          value={value}
          maxLength={LIMITS.nickname}
          onChange={(e) => { setValue(e.target.value); setError(false); }}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") cancel();
          }}
          placeholder={placeholder}
          aria-label={t("nameLabel")}
          className="min-w-0 flex-1 rounded-full border-[1px] border-[#E88D67] bg-white px-[16px] py-[8px] text-[20px] text-[#2B303A] outline-none"
        />
        <button
          type="button"
          onClick={save}
          disabled={!valid || pending}
          aria-label={t("nameSave")}
          className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-[#E88D67] text-white disabled:opacity-50"
        >
          <Check size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={cancel}
          aria-label={t("nameCancel")}
          className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-white text-[#6B645C]"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-[6px] text-[12px] leading-[1.7] text-[#6B645C]">{t("nameHelp")}</p>
      {error && <p className="mt-[4px] text-[13px] text-[#D96B6B]">{t("nameError")}</p>}
    </div>
  );
}