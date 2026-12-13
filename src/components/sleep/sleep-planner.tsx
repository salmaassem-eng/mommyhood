"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { Bell, Cloud, Moon, RotateCcw, Settings2, Sun } from "lucide-react";
import { saveSleepPlan } from "../../app/actions/sleep";
import {
  DEFAULT_WAKE, EVENTS, LEAD_OPTIONS, TEMPLATES, buildSchedule, getTemplate, isHHMM,
  spanMinutes, summarize, templateForAge, type SleepItem, type SleepPlan,
} from "../../lib/sleep-logic";

type Props = {
  locale: string;
  signedIn: boolean;
  lifeStage: "planning" | "pregnant" | "baby" | null;
  pregnancyMonth: number | null;
  ageMonths: number | null;
  savedPlan: SleepPlan | null;
};

const KIND = {
  wake: { color: "#F2C14E", Icon: Sun },
  nap: { color: "#8FA6D6", Icon: Cloud },
  bed: { color: "#6C7AB8", Icon: Moon },
} as const;

function TimeField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <input
      type="time"
      dir="ltr"
      aria-label={label}
      value={value}
      onChange={(e) => e.target.value && onChange(e.target.value)}
      className="rounded-full bg-[#F5ECE6] px-[14px] py-[8px] text-[16px] text-[#2B303A] outline-none focus:ring-[2px] focus:ring-[#E88D67]"
    />
  );
}

export function SleepPlanner({ locale, signedIn, lifeStage, pregnancyMonth, ageMonths, savedPlan }: Props) {
  const t = useTranslations("Sleep");
  const reduce = useReducedMotion();

  const currentTemplateId =
    ageMonths !== null ? templateForAge(ageMonths).id : lifeStage === "pregnant" || lifeStage === "planning" ? "t0" : "t5";

  const initialId = savedPlan?.templateId ?? currentTemplateId;
  const [templateId, setTemplateId] = useState(initialId);
  const [wakeTime, setWakeTime] = useState(savedPlan?.wakeTime ?? DEFAULT_WAKE);
  const [items, setItems] = useState<SleepItem[]>(
    () => savedPlan?.items ?? buildSchedule(getTemplate(initialId)!, DEFAULT_WAKE),
  );
  const [remindersEnabled, setRemindersEnabled] = useState(savedPlan?.remindersEnabled ?? false);
  const [leadMinutes, setLeadMinutes] = useState(savedPlan?.leadMinutes ?? 15);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const template = getTemplate(templateId)!;
  const base = buildSchedule(template, wakeTime);
  const sum = summarize(items);
  const totalHours = sum.totalMinutes / 60;
  const inRange = totalHours >= template.range[0] && totalHours <= template.range[1];
  const hm = (m: number) => t("hm", { h: Math.floor(m / 60), m: m % 60 });
  const outgrown = !!savedPlan && ageMonths !== null && savedPlan.templateId !== currentTemplateId;

  const regenerate = (tid: string, wake: string) => {
    setItems(buildSchedule(getTemplate(tid)!, wake));
    setState("idle");
  };
  const pickTemplate = (id: string) => { setTemplateId(id); regenerate(id, wakeTime); };
  const changeWake = (v: string) => { if (isHHMM(v)) { setWakeTime(v); regenerate(templateId, v); } };
  const updateItem = (id: string, patch: Partial<SleepItem>) => {
    setItems((cur) => cur.map((it) => (it.id === id ? { ...it, ...patch } : it)));
    setState("idle");
  };

  // فترة الصحيان بين كل حدثين
  const awake: Record<string, number> = {};
  let prevEnd = items.find((i) => i.kind === "wake")?.start ?? wakeTime;
  for (const it of items) {
    if (it.kind === "wake") continue;
    const span = spanMinutes(prevEnd, it.start);
    if (span < 720) awake[it.id] = span;
    if (it.end) prevEnd = it.end;
  }

  const plan: SleepPlan = { templateId, wakeTime, items, remindersEnabled, leadMinutes };

  async function save() {
    setState("saving");
    try {
      const res = await saveSleepPlan(plan);
      if (res.ok) {
        window.dispatchEvent(new CustomEvent(EVENTS.plan, { detail: res.plan }));
        setState("saved");
      } else setState("error");
    } catch {
      setState("error");
    }
  }

  function testReminder() {
    window.dispatchEvent(
      new CustomEvent(EVENTS.toast, {
        detail: { text: t("testText", { minutes: leadMinutes }), sub: t("brandName") },
      }),
    );
  }

  const signInHref = `/api/auth/signin?callbackUrl=${encodeURIComponent(`/${locale}/planners/sleep`)}`;
  let napNumber = 0;

  return (
    <div className="grid gap-[20px] lg:grid-cols-[1fr_360px]">
      {/* ───── العمود الرئيسي ───── */}
      <div>
        <div className="flex flex-wrap items-center gap-[10px]">
          {ageMonths !== null && (
            <span className="rounded-full bg-[#E88D67] px-[14px] py-[6px] text-[14px] text-white">
              {t("babyAge", { months: ageMonths })}
            </span>
          )}
          {lifeStage === "pregnant" && pregnancyMonth && (
            <span className="rounded-full bg-[#7A9E7E] px-[14px] py-[6px] text-[14px] text-white">
              {t("pregnantChip", { month: pregnancyMonth })}
            </span>
          )}
          {signedIn && (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(EVENTS.onboarding))}
              className="flex items-center gap-[6px] text-[13px] text-[#6B645C] underline-offset-4 hover:underline"
            >
              <Settings2 size={14} aria-hidden="true" />
              {t("changeInfo")}
            </button>
          )}
        </div>
        {lifeStage === "pregnant" && <p className="mt-[8px] text-[14px] text-[#6B645C]">{t("pregnantNote")}</p>}

        <p className="mt-[18px] text-[14px] text-[#6B645C]">{t("ageTitle")}</p>
        <div className="mt-[8px] flex flex-wrap gap-[8px]">
          {TEMPLATES.map((tp) => {
            const active = tp.id === templateId;
            return (
              <button
                key={tp.id}
                type="button"
                aria-pressed={active}
                onClick={() => pickTemplate(tp.id)}
                className={`rounded-full px-[16px] py-[8px] text-[14px] transition-colors ${
                  active ? "bg-[#2B303A] text-white" : "bg-[#F5ECE6] text-[#6B645C] hover:bg-[#EBDDD2]"
                }`}
              >
                {t(`bands.${tp.id}`)}
              </button>
            );
          })}
        </div>

        {outgrown && (
          <div className="mt-[16px] flex flex-wrap items-center justify-between gap-[10px] rounded-[12px] bg-[#E88D67]/15 p-[14px]">
            <p className="text-[14px] text-[#2B303A]">{t("outgrown")}</p>
            <button
              type="button"
              onClick={() => pickTemplate(currentTemplateId)}
              className="rounded-full bg-[#E88D67] px-[18px] py-[8px] text-[14px] text-white"
            >
              {t("update")}
            </button>
          </div>
        )}
        {template.newborn && (
          <p className="mt-[16px] rounded-[12px] bg-[#8FA6D6]/15 p-[14px] text-[14px] leading-[1.8] text-[#2B303A]">
            {t("newbornNote")}
          </p>
        )}

        {/* الجدول */}
        <ol className="mt-[20px]">
          {items.map((it, i) => {
            const { color, Icon } = KIND[it.kind];
            const b = base.find((x) => x.id === it.id);
            const edited = !b || b.start !== it.start || b.end !== it.end;
            const label = it.kind === "wake" ? t("wake") : it.kind === "bed" ? t("bed") : t("nap", { n: ++napNumber });
            const isLast = i === items.length - 1;

            return (
              <motion.li
                key={it.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 22, delay: i * 0.05 }}
                className="relative flex gap-[14px] pb-[18px]"
              >
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute start-[21px] top-[44px] bottom-0 w-[2px] rounded-full bg-[#F5ECE6]"
                  />
                )}
                <span
                  className="relative z-10 flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: color }}
                >
                  <Icon size={20} aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1">
                  {awake[it.id] !== undefined && (
                    <p className="mb-[6px] text-[12px] text-[#6B645C]">{t("awake", { count: awake[it.id] })}</p>
                  )}
                  <div className="rounded-[16px] bg-white p-[14px] shadow-[0_8px_24px_rgba(43,48,58,0.06)]">
                    <div className="flex flex-wrap items-center justify-between gap-[8px]">
                      <h3 className="text-[18px] text-[#2B303A]">{label}</h3>
                      <div className="flex items-center gap-[8px] text-[12px]">
                        {it.kind === "nap" && it.end && (
                          <span className="rounded-full bg-[#F5ECE6] px-[10px] py-[3px] text-[#6B645C]">
                            {t("min", { count: spanMinutes(it.start, it.end) })}
                          </span>
                        )}
                        {edited && it.kind !== "wake" && (
                          <span className="rounded-full bg-[#E88D67]/15 px-[10px] py-[3px] text-[#E88D67]">{t("edited")}</span>
                        )}
                      </div>
                    </div>

                    <div className="mt-[10px] flex flex-wrap items-center gap-[8px]">
                      {it.kind === "wake" ? (
                        <span dir="ltr" className="text-[22px] text-[#2B303A]">{it.start}</span>
                      ) : it.kind === "nap" ? (
                        <>
                          <TimeField label={`${label} ${t("from")}`} value={it.start} onChange={(v) => updateItem(it.id, { start: v })} />
                          <span className="text-[13px] text-[#6B645C]">{t("to")}</span>
                          <TimeField label={`${label} ${t("to")}`} value={it.end ?? it.start} onChange={(v) => updateItem(it.id, { end: v })} />
                        </>
                      ) : (
                        <TimeField label={label} value={it.start} onChange={(v) => updateItem(it.id, { start: v })} />
                      )}
                    </div>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ol>

        <button
          type="button"
          onClick={() => regenerate(templateId, wakeTime)}
          className="flex items-center gap-[8px] rounded-full border-[1px] border-[#E88D67] px-[18px] py-[10px] text-[14px] text-[#2B303A] transition-colors hover:bg-[#F5ECE6]"
        >
          <RotateCcw size={16} aria-hidden="true" />
          {t("reset")}
        </button>
      </div>

      {/* ───── العمود الجانبي ───── */}
      <aside className="space-y-[16px] lg:sticky lg:top-[96px] lg:self-start">
        <div className="rounded-[16px] bg-[#F5ECE6] p-[18px]">
          <label className="block">
            <span className="text-[14px] text-[#6B645C]">{t("wakeLabel")}</span>
            <div className="mt-[8px]">
              <input
                type="time"
                dir="ltr"
                value={wakeTime}
                onChange={(e) => changeWake(e.target.value)}
                className="w-full rounded-full bg-white px-[16px] py-[10px] text-[20px] text-[#2B303A] outline-none focus:ring-[2px] focus:ring-[#E88D67]"
              />
            </div>
          </label>
        </div>

        <div className="rounded-[16px] bg-white p-[18px] shadow-[0_8px_24px_rgba(43,48,58,0.06)]">
          <dl className="grid grid-cols-2 gap-[10px]">
            {[
              [t("stats.naps"), String(sum.napCount), "#8FA6D6"],
              [t("stats.day"), hm(sum.dayMinutes), "#F2C14E"],
              [t("stats.night"), hm(sum.nightMinutes), "#6C7AB8"],
              [t("stats.total"), hm(sum.totalMinutes), "#7A9E7E"],
            ].map(([label, value, color]) => (
              <div key={label} className="rounded-[12px] p-[12px]" style={{ backgroundColor: `${color}1F` }}>
                <dt className="text-[12px] text-[#6B645C]">{label}</dt>
                <dd className="mt-[2px] text-[18px] text-[#2B303A]">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-[12px] text-[13px] leading-[1.7] text-[#6B645C]">
            {t("range", { min: template.range[0], max: template.range[1] })} ({t("rangeSource")})
          </p>
          {!inRange && <p className="mt-[6px] text-[12px] leading-[1.7] text-[#6B645C]">{t("outsideRange")}</p>}
        </div>

        <div className="rounded-[16px] bg-white p-[18px] shadow-[0_8px_24px_rgba(43,48,58,0.06)]">
          <div className="flex items-center justify-between gap-[12px]">
            <h3 className="flex items-center gap-[8px] text-[17px] text-[#2B303A]">
              <Bell size={18} className="text-[#E88D67]" aria-hidden="true" />
              {t("remindersToggle")}
            </h3>
            <button
              type="button"
              role="switch"
              aria-checked={remindersEnabled}
              aria-label={t("remindersToggle")}
              onClick={() => { setRemindersEnabled((v) => !v); setState("idle"); }}
              className={`relative h-[28px] w-[50px] shrink-0 rounded-full transition-colors ${remindersEnabled ? "bg-[#7A9E7E]" : "bg-[#D8CFC7]"}`}
            >
              <motion.span
                layout
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className={`absolute top-[3px] h-[22px] w-[22px] rounded-full bg-white shadow ${remindersEnabled ? "end-[3px]" : "start-[3px]"}`}
              />
            </button>
          </div>

          {remindersEnabled && (
            <div className="mt-[14px]">
              <p className="text-[13px] text-[#6B645C]">{t("leadLabel")}</p>
              <div className="mt-[6px] flex flex-wrap gap-[8px]">
                {LEAD_OPTIONS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={leadMinutes === n}
                    onClick={() => { setLeadMinutes(n); setState("idle"); }}
                    className={`rounded-full px-[14px] py-[6px] text-[14px] ${
                      leadMinutes === n ? "bg-[#2B303A] text-white" : "bg-[#F5ECE6] text-[#6B645C]"
                    }`}
                  >
                    {t("leadOption", { count: n })}
                  </button>
                ))}
              </div>
              <button type="button" onClick={testReminder} className="mt-[12px] text-[14px] text-[#E88D67] underline-offset-4 hover:underline">
                {t("test")}
              </button>
              <p className="mt-[8px] text-[12px] leading-[1.7] text-[#6B645C]">{t("remindersNote")}</p>
            </div>
          )}
        </div>

        {signedIn ? (
          <div>
            <button
              type="button"
              onClick={save}
              disabled={state === "saving"}
              className="w-full rounded-full bg-[#E88D67] px-[24px] py-[14px] text-[16px] text-white transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              {state === "saving" ? t("saving") : state === "saved" ? t("saved") : t("save")}
            </button>
            {state === "error" && <p className="mt-[8px] text-center text-[13px] text-[#D96B6B]">{t("saveError")}</p>}
          </div>
        ) : (
          <div className="rounded-[16px] bg-[#2B303A] p-[18px] text-white">
            <p className="text-[15px] leading-[1.8]">{t("signInTitle")}</p>
            <a
              href={signInHref}
              className="mt-[12px] inline-block rounded-full bg-white px-[24px] py-[10px] text-[15px] text-[#2B303A]"
            >
              {t("signIn")}
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}