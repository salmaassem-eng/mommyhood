"use client";
import { useCallback, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Camera, Check, Upload } from "lucide-react";
import { setAvatarMode, uploadAvatar } from "../../app/actions/profile";
import { useDismiss } from "../../lib/use-dismiss";
import { Avatar } from "./avatar";

type Mode = "letter" | "google" | "custom";

async function toSquareJpeg(file: File, size = 256) {
  const bmp = await createImageBitmap(file);
  const side = Math.min(bmp.width, bmp.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  canvas
    .getContext("2d")!
    .drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, size, size);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function AvatarEditor({
  name, seed, mode, googleSrc, customSrc, size = 68,
}: {
  name: string | null;
  seed: string;
  mode: Mode;
  googleSrc: string | null;
  customSrc: string | null;
  size?: number;
}) {
  const t = useTranslations("Profile");
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<Mode>(mode);
  const [custom, setCustom] = useState<string | null>(customSrc);
  const [draft, setDraft] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, start] = useTransition();

  const close = useCallback(() => { setOpen(false); setDraft(null); setMsg(null); }, []);
  useDismiss(rootRef, open, close);

  const shown = current === "google" ? googleSrc : current === "custom" ? custom : null;

  function choose(m: Mode) {
    setMsg(null);
    start(async () => {
      try {
        const res = await setAvatarMode(m);
        if (res.ok) {
          setCurrent(m);
          router.refresh();
          close();
        } else setMsg(t("avatarError"));
      } catch {
        setMsg(t("avatarError"));
      }
    });
  }

  async function pickFile(file: File | undefined) {
    if (!file) return;
    setMsg(null);
    if (!file.type.startsWith("image/") || file.size > 8_000_000) return setMsg(t("avatarBig"));
    try {
      setDraft(await toSquareJpeg(file));
    } catch {
      setMsg(t("avatarError"));
    }
  }

  function saveDraft() {
    if (!draft) return;
    start(async () => {
      try {
        const res = await uploadAvatar(draft);
        if (res.ok) {
          setCustom(res.src ?? null);
          setCurrent("custom");
          router.refresh();
          close();
        } else setMsg(res.error === "setup" ? t("avatarSetup") : t("avatarError"));
      } catch {
        setMsg(t("avatarError"));
      }
    });
  }

  const row = (active: boolean) =>
    `flex w-full items-center gap-[12px] rounded-[12px] px-[10px] py-[8px] text-start text-[14px] text-[#2B303A] transition-colors hover:bg-[#F5ECE6] disabled:opacity-50 ${
      active ? "bg-[#F5ECE6]" : ""
    }`;

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t("avatarChange")}
        className="relative block rounded-full"
      >
        <Avatar name={name} seed={seed} size={size} src={shown} />
        <span className="absolute -bottom-[2px] -end-[2px] flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#E88D67] text-white ring-[3px] ring-[#F5ECE6]">
          <Camera size={13} aria-hidden="true" />
        </span>
      </button>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          void pickFile(e.target.files?.[0]);
          e.target.value = ""; // عشان تقدري تختاري نفس الملف تاني
        }}
      />

      {open && (
        <div
          role="dialog"
          aria-label={t("avatarChange")}
          className="absolute start-0 top-[calc(100%+12px)] z-20 w-[280px] max-w-[calc(100vw-40px)] rounded-[16px] border-[1px] border-[#F5ECE6] bg-white p-[8px] shadow-[0_16px_40px_rgba(43,48,58,0.14)]"
        >
          {draft ? (
            <div className="p-[10px] text-center">
              <div className="flex justify-center">
                <Avatar name={name} seed={seed} size={96} src={draft} />
              </div>
              <div className="mt-[12px] flex justify-center gap-[8px]">
                <button
                  type="button"
                  disabled={busy}
                  onClick={saveDraft}
                  className="rounded-full bg-[#E88D67] px-[18px] py-[8px] text-[14px] text-white disabled:opacity-50"
                >
                  {busy ? t("avatarSaving") : t("avatarSave")}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setDraft(null)}
                  className="rounded-full border-[1px] border-[#F5ECE6] px-[16px] py-[8px] text-[14px] text-[#6B645C]"
                >
                  {t("avatarCancel")}
                </button>
              </div>
            </div>
          ) : (
            <>
              <button type="button" disabled={busy} onClick={() => choose("letter")} className={row(current === "letter")}>
                <Avatar name={name} seed={seed} size={36} />
                <span className="flex-1">{t("avatarLetter")}</span>
                {current === "letter" && <Check size={16} className="text-[#E88D67]" aria-hidden="true" />}
              </button>

              <button
                type="button"
                disabled={busy || !googleSrc}
                onClick={() => choose("google")}
                className={row(current === "google")}
              >
                <Avatar name={name} seed={seed} size={36} src={googleSrc} />
                <span className="flex-1">{googleSrc ? t("avatarGoogle") : t("avatarGoogleNone")}</span>
                {current === "google" && <Check size={16} className="text-[#E88D67]" aria-hidden="true" />}
              </button>

              {custom && (
                <button type="button" disabled={busy} onClick={() => choose("custom")} className={row(current === "custom")}>
                  <Avatar name={name} seed={seed} size={36} src={custom} />
                  <span className="flex-1">{t("avatarMine")}</span>
                  {current === "custom" && <Check size={16} className="text-[#E88D67]" aria-hidden="true" />}
                </button>
              )}

              <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className={row(false)}>
                <span className="flex h-[36px] w-[36px] items-center justify-center rounded-full bg-[#F5ECE6] text-[#E88D67]">
                  <Upload size={16} aria-hidden="true" />
                </span>
                <span className="flex-1">{t("avatarUpload")}</span>
              </button>
            </>
          )}

          {msg && <p className="px-[10px] pt-[6px] text-[13px] text-[#D96B6B]">{msg}</p>}
          <p className="px-[10px] pb-[4px] pt-[8px] text-[11px] leading-[1.7] text-[#6B645C]">{t("avatarHelp")}</p>
        </div>
      )}
    </div>
  );
}