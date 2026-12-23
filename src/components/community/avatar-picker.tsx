"use client";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { setAvatarMode, uploadAvatar } from "../../app/actions/profile";
import { Avatar } from "./avatar";

type Mode = "letter" | "google" | "custom";

async function toSquareJpeg(file: File, size = 256) {
  const bmp = await createImageBitmap(file);
  const side = Math.min(bmp.width, bmp.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  canvas.getContext("2d")!.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, size, size);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function AvatarPicker({
  name, seed, mode, googleSrc, customSrc,
}: { name: string | null; seed: string; mode: Mode; googleSrc: string | null; customSrc: string | null }) {
  const t = useTranslations("Profile");
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [current, setCurrent] = useState<Mode>(mode);
  const [custom, setCustom] = useState<string | null>(customSrc);
  const [draft, setDraft] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, start] = useTransition();

  function choose(m: Mode) {
    setMsg(null);
    start(async () => {
      try {
        const res = await setAvatarMode(m);
        if (res.ok) { setCurrent(m); router.refresh(); } else setMsg(t("avatarError"));
      } catch { setMsg(t("avatarError")); }
    });
  }

  async function pickFile(file: File | undefined) {
    if (!file) return;
    setMsg(null);
    if (!file.type.startsWith("image/") || file.size > 8_000_000) return setMsg(t("avatarBig"));
    try { setDraft(await toSquareJpeg(file)); } catch { setMsg(t("avatarError")); }
  }

  function saveDraft() {
    if (!draft) return;
    start(async () => {
      try {
        const res = await uploadAvatar(draft);
        if (res.ok) {
          setCustom(res.src ?? null); setCurrent("custom"); setDraft(null); setMsg(t("avatarSaved")); router.refresh();
        } else setMsg(res.error === "setup" ? t("avatarSetup") : t("avatarError"));
      } catch { setMsg(t("avatarError")); }
    });
  }

  const card = (active: boolean) =>
    `relative flex flex-col items-center gap-[8px] rounded-[16px] border-[2px] bg-white p-[14px] text-[14px] text-[#2B303A] transition-colors ${
      active ? "border-[#E88D67]" : "border-transparent hover:border-[#F5ECE6]"
    }`;
  const tick = (
    <span className="absolute end-[8px] top-[8px] flex h-[20px] w-[20px] items-center justify-center rounded-full bg-[#E88D67] text-white">
      <Check size={12} aria-hidden="true" />
    </span>
  );

  return (
    <div>
      <h2 className="text-[18px] text-[#2B303A]">{t("avatarTitle")}</h2>
      <div className="mt-[10px] grid grid-cols-3 gap-[10px]">
        <button type="button" disabled={busy} onClick={() => choose("letter")} className={card(current === "letter")}>
          {current === "letter" && tick}
          <Avatar name={name} seed={seed} size={56} />
          {t("avatarLetter")}
        </button>

        <button
          type="button"
          disabled={busy || !googleSrc}
          onClick={() => choose("google")}
          className={`${card(current === "google")} disabled:opacity-50`}
        >
          {current === "google" && tick}
          <Avatar name={name} seed={seed} size={56} src={googleSrc} />
          {googleSrc ? t("avatarGoogle") : t("avatarGoogleNone")}
        </button>

        <div className={card(current === "custom")}>
          {current === "custom" && tick}
          <button
            type="button"
            disabled={busy || (!custom && !draft)}
            onClick={() => custom && choose("custom")}
            aria-label={t("avatarCustom")}
          >
            <Avatar name={name} seed={seed} size={56} src={draft ?? custom} />
          </button>
          <span>{t("avatarCustom")}</span>
        </div>
      </div>

      <div className="mt-[12px] flex flex-wrap items-center gap-[10px]">
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => pickFile(e.target.files?.[0])} />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="rounded-full border-[1px] border-[#E88D67] px-[18px] py-[8px] text-[14px] text-[#2B303A] hover:bg-[#F5ECE6]"
        >
          {t("avatarChoose")}
        </button>
        {draft && (
          <button
            type="button"
            disabled={busy}
            onClick={saveDraft}
            className="rounded-full bg-[#E88D67] px-[20px] py-[8px] text-[14px] text-white disabled:opacity-50"
          >
            {busy ? t("avatarSaving") : t("avatarSave")}
          </button>
        )}
        {msg && <span className="text-[13px] text-[#6B645C]">{msg}</span>}
      </div>
      <p className="mt-[8px] text-[12px] leading-[1.8] text-[#6B645C]">{t("avatarHelp")}</p>
    </div>
  );
}
