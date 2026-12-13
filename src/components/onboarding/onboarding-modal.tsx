"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { Baby, Flower2, Heart, X } from "lucide-react";
import { saveOnboarding } from "../../app/actions/sleep";
import { EVENTS, localISODate } from "../../lib/sleep-logic";

type Stage = "baby" | "pregnant" | "planning";
const SKIP_KEY = "khota-onboarding-skipped";

const OPTIONS = [
  { id: "baby", Icon: Baby, color: "#E88D67" },
  { id: "pregnant", Icon: Heart, color: "#7A9E7E" },
  { id: "planning", Icon: Flower2, color: "#8FA6D6" },
] as const;

export function OnboardingModal({ autoOpen }: { autoOpen: boolean }) {
  const t = useTranslations("Onboarding");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<Stage | null>(null);
  const [date, setDate] = useState("");
  const [month, setMonth] = useState<number | null>(null);
  const [today, setToday] = useState("");
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setToday(localISODate(new Date()));
    let skipped = false;
    try { skipped = sessionStorage.getItem(SKIP_KEY) === "1"; } catch { /* مفيش تخزين */ }
    if (autoOpen && !skipped) setOpen(true);

    const onOpen = () => { setStage(null); setError(false); setOpen(true); };
    window.addEventListener(EVENTS.onboarding, onOpen);
    return () => window.removeEventListener(EVENTS.onboarding, onOpen);
  }, [autoOpen]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && skip();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function skip() {
    try { sessionStorage.setItem(SKIP_KEY, "1"); } catch { /* مفيش تخزين */ }
    setOpen(false);
  }

  const canSubmit =
    stage === "planning" ||
    (stage === "baby" && !!date && (!today || date <= today)) ||
    (stage === "pregnant" && month !== null);

  function submit() {
    if (!stage || !canSubmit) return;
    setError(false);
    startTransition(async () => {
      try {
        const res = await saveOnboarding({
          stage,
          birthDate: stage === "baby" ? date : undefined,
          pregnancyMonth: stage === "pregnant" ? (month ?? undefined) : undefined,
        });
        if (res.ok) {
          setOpen(false);
          router.refresh();
        } else setError(true);
      } catch {
        setError(true);
      }
    });
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#2B303A]/50 p-[16px] backdrop-blur-[4px]"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="onb-title"
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="relative max-h-[90vh] w-full max-w-[460px] overflow-y-auto rounded-[20px] bg-[#FDF8F5] p-[24px] shadow-[0_24px_64px_rgba(43,48,58,0.3)]"
          >
            <button
              type="button"
              onClick={skip}
              aria-label={t("close")}
              className="absolute end-[16px] top-[16px] flex h-[36px] w-[36px] items-center justify-center rounded-full bg-[#F5ECE6] text-[#6B645C]"
            >
              <X size={16} aria-hidden="true" />
            </button>

            <h2 id="onb-title" className="pe-[40px] text-[26px] leading-[1.4] text-[#2B303A]">{t("title")}</h2>
            <p className="mt-[6px] text-[15px] leading-[1.8] text-[#6B645C]">{t("subtitle")}</p>

            <div className="mt-[18px] grid gap-[10px]">
              {OPTIONS.map(({ id, Icon, color }) => {
                const active = stage === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStage(id)}
                    className="flex items-center gap-[14px] rounded-[12px] border-[2px] bg-white p-[14px] text-start transition-colors"
                    style={{ borderColor: active ? color : "transparent" }}
                  >
                    <span
                      className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: color }}
                    >
                      <Icon size={22} aria-hidden="true" />
                    </span>
                    <span className="text-[18px] text-[#2B303A]">{t(`${id}Option`)}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence initial={false}>
              {stage && (
                <motion.div
                  key={stage}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-[16px]">
                    {stage === "baby" && (
                      <label className="block">
                        <span className="text-[14px] text-[#6B645C]">{t("birthLabel")}</span>
                        <input
                          type="date"
                          dir="ltr"
                          value={date}
                          max={today || undefined}
                          min="2015-01-01"
                          onChange={(e) => setDate(e.target.value)}
                          className="mt-[6px] w-full rounded-[16px] border-[1px] border-[#F5ECE6] bg-white px-[14px] py-[12px] text-[16px] text-[#2B303A] outline-none focus:border-[#E88D67]"
                        />
                      </label>
                    )}
                    {stage === "pregnant" && (
                      <div>
                        <span className="text-[14px] text-[#6B645C]">{t("monthLabel")}</span>
                        <div className="mt-[8px] grid grid-cols-9 gap-[6px]">
                          {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
                            <button
                              key={n}
                              type="button"
                              aria-pressed={month === n}
                              onClick={() => setMonth(n)}
                              className={`rounded-full py-[10px] text-[15px] transition-colors ${
                                month === n ? "bg-[#7A9E7E] text-white" : "bg-white text-[#2B303A]"
                              }`}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    {stage === "planning" && (
                      <p className="rounded-[16px] bg-[#8FA6D6]/15 p-[14px] text-[14px] leading-[1.8] text-[#2B303A]">
                        {t("planningNote")}
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {error && <p className="mt-[12px] text-[14px] text-[#D96B6B]">{t("error")}</p>}

            <div className="mt-[20px] flex items-center justify-between gap-[12px]">
              <button type="button" onClick={skip} className="text-[14px] text-[#6B645C] underline-offset-4 hover:underline">
                {t("skip")}
              </button>
              <button
                type="button"
                disabled={!canSubmit || pending}
                onClick={submit}
                className="rounded-full bg-[#E88D67] px-[28px] py-[12px] text-[15px] text-white transition-opacity disabled:opacity-50"
              >
                {t("submit")}
              </button>
            </div>
            <p className="mt-[12px] text-[12px] text-[#6B645C]">{t("privacy")}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}