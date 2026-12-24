"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, X } from "lucide-react";
import { EVENTS, buildReminders, type SleepPlan } from "../../lib/sleep-logic";

type Toast = { id: number; text: string; sub: string };

export function SleepReminders() {
  const t = useTranslations("Reminders");
  const [plan, setPlan] = useState<SleepPlan | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const fired = useRef(new Set<string>());
  const seq = useRef(0);

  const close = useCallback((id: number) => setToasts((cur) => cur.filter((x) => x.id !== id)), []);
  const push = useCallback(
    (text: string, sub: string) => {
      const id = ++seq.current;
      setToasts((cur) => [...cur.slice(-2), { id, text, sub }]);
      setTimeout(() => close(id), 14000);
    },
    [close],
  );

  // تحميل الخطة، والاستماع لتحديثاتها ولطلبات التجربة
  useEffect(() => {
    let alive = true;
    const run = () => {
  fetch("/api/sleep-plan", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => { if (alive && d?.plan) setPlan(d.plan); })
    .catch(() => {});
};
const idle =
  typeof window.requestIdleCallback === "function"
    ? window.requestIdleCallback(run)
    : window.setTimeout(run, 2000);

    const onPlan = (e: Event) => setPlan((e as CustomEvent<SleepPlan | null>).detail);
    const onToast = (e: Event) => {
      const d = (e as CustomEvent<{ text: string; sub: string }>).detail;
      push(d.text, d.sub);
    };
    window.addEventListener(EVENTS.plan, onPlan);
    window.addEventListener(EVENTS.toast, onToast);
    return () => {
      alive = false;
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(idle as number);
      else clearTimeout(idle as number);
      window.removeEventListener(EVENTS.plan, onPlan);
      window.removeEventListener(EVENTS.toast, onToast);
    };
  }, [push]);

  // فحص كل 20 ثانية. التنبيه بيظهر لو ميعاده عدّى من أقل من دقيقتين.
  useEffect(() => {
    if (!plan?.remindersEnabled) return;
    let first = true;

    const tick = () => {
      const now = new Date();
      const nowMin = now.getHours() * 60 + now.getMinutes();
      const day = now.toDateString();
      for (const r of buildReminders(plan)) {
        const key = `${day}|${r.key}|${r.atMin}`;
        const due = (nowMin - r.atMin + 1440) % 1440 <= 2;
        if (!due || fired.current.has(key)) continue;
        fired.current.add(key);
        if (first) continue; // أول فحص بنعلّم بس، عشان متظهرش تنبيهات فاتت
        const what = r.item === "bed" ? t("bed") : t("nap", { n: r.napIndex ?? 1 });
        push(
          r.kind === "soon" ? t("soon", { minutes: plan.leadMinutes, what }) : t("now", { what }),
          t("brand"),
        );
      }
      first = false;
    };

    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, [plan, t, push]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex flex-col items-center gap-2.5 px-4"
    >
      <AnimatePresence>
        {toasts.map((x) => (
          <motion.div
            key={x.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="pointer-events-auto flex w-full max-w-105 items-start gap-3 rounded-2xl bg-[#2B303A] p-3.5 pe-3 text-white shadow-[0_16px_40px_rgba(43,48,58,0.3)]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E88D67]">
              <Bell size={18} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-white/60">{x.sub}</p>
              <p className="text-[15px] leading-[1.7]">{x.text}</p>
            </div>
            <button
              type="button"
              onClick={() => close(x.id)}
              aria-label={t("close")}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/60 hover:bg-white/10"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}