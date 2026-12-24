export type ItemKind = "wake" | "nap" | "bed";
export type SleepItem = { id: string; kind: ItemKind; start: string; end?: string };
export type SleepPlan = {
  templateId: string;
  wakeTime: string;
  items: SleepItem[];
  remindersEnabled: boolean;
  leadMinutes: number;
};

export type Template = {
  id: string;
  fromMonths: number;
  toMonths: number;
  windows: number[];
  naps: number[];
  range: [number, number];
  newborn?: boolean;
};

export const TEMPLATES: Template[] = [
  { id: "t0", fromMonths: 0, toMonths: 1, newborn: true, range: [14, 17],
    windows: [60, 60, 60, 60, 75, 75, 60], naps: [60, 60, 60, 60, 60, 60] },
  { id: "t1", fromMonths: 1, toMonths: 3, newborn: true, range: [14, 17],
    windows: [75, 75, 75, 75, 90, 75], naps: [60, 60, 60, 45, 45] },
  { id: "t3", fromMonths: 3, toMonths: 5, range: [12, 17],
    windows: [100, 110, 120, 130, 90], naps: [60, 60, 45, 30] },
  { id: "t5", fromMonths: 5, toMonths: 7, range: [12, 16],
    windows: [120, 135, 150, 165], naps: [75, 60, 45] },
  { id: "t7", fromMonths: 7, toMonths: 10, range: [12, 16],
    windows: [165, 195, 240], naps: [75, 60] },
  { id: "t10", fromMonths: 10, toMonths: 15, range: [11, 16],
    windows: [195, 225, 240], naps: [90, 75] },
  { id: "t15", fromMonths: 15, toMonths: 24, range: [11, 14],
    windows: [300, 330], naps: [120] },
  { id: "t24", fromMonths: 24, toMonths: 36, range: [11, 14],
    windows: [330, 360], naps: [105] },
];

export const LEAD_OPTIONS = [5, 10, 15, 30] as const;
export const DEFAULT_WAKE = "07:00";

/* أسماء أحداث المتصفح اللي بتربط المكوّنات ببعض */
export const EVENTS = {
  plan: "khota:sleep-plan",
  toast: "khota:toast",
  onboarding: "khota:open-onboarding",
} as const;

const DAY = 1440;

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export const toHHMM = (min: number) => {
  const x = ((Math.round(min) % DAY) + DAY) % DAY;
  return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`;
};

export const isHHMM = (v: unknown): v is string =>
  typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

/** المدة من وقت لوقت (بتعدّي نص الليل لو لازم) */
export const spanMinutes = (start: string, end: string) =>
  (((toMinutes(end) - toMinutes(start)) % DAY) + DAY) % DAY;

export function getTemplate(id: string) {
  return TEMPLATES.find((t) => t.id === id);
}

export function templateForAge(ageMonths: number): Template {
  return (
    TEMPLATES.find((t) => ageMonths >= t.fromMonths && ageMonths < t.toMonths) ??
    TEMPLATES[TEMPLATES.length - 1]
  );
}

export const MAX_NAPS = 6;

/** بيقسّم إجمالي على عدد أجزاء متساوي (بتقريب لـ 5 دقايق)، والجزء الأخير بياخد الباقي */
function splitEvenly(total: number, parts: number, minEach: number) {
  if (parts <= 0) return [];
  const base = Math.max(minEach, Math.round(total / parts / 5) * 5);
  const out = Array.from({ length: parts }, () => base);
  out[parts - 1] = Math.max(minEach, total - base * (parts - 1));
  return out;
}

/** napCount اختياري: لو مختلف عن المقترح، الإجمالي بيتقسّم على العدد الجديد وميعاد نوم الليل ما بيتغيرش */
export function buildSchedule(
  template: Template,
  wakeTime: string,
  napCount: number = template.naps.length,
): SleepItem[] {
  const n = Math.min(MAX_NAPS, Math.max(0, Math.round(napCount)));
  const same = n === template.naps.length;
  const totalNap = template.naps.reduce((s, x) => s + x, 0);
  const totalAwake = template.windows.reduce((s, x) => s + x, 0);

  const naps = same ? template.naps : splitEvenly(totalNap, n, 15);
  const windows = same
    ? template.windows
    : splitEvenly(totalAwake + (n === 0 ? totalNap : 0), n + 1, 15);

  let cursor = toMinutes(wakeTime);
  const items: SleepItem[] = [{ id: "wake", kind: "wake", start: toHHMM(cursor) }];
  naps.forEach((len, i) => {
    cursor += windows[i];
    items.push({ id: `nap-${i + 1}`, kind: "nap", start: toHHMM(cursor), end: toHHMM(cursor + len) });
    cursor += len;
  });
  cursor += windows[naps.length];
  items.push({ id: "bed", kind: "bed", start: toHHMM(cursor) });
  return items;
}

export function summarize(items: SleepItem[]) {
  const naps = items.filter((i) => i.kind === "nap" && i.end);
  const dayMinutes = naps.reduce((s, n) => s + spanMinutes(n.start, n.end!), 0);
  const wake = items.find((i) => i.kind === "wake");
  const bed = items.find((i) => i.kind === "bed");
  const nightMinutes = wake && bed ? spanMinutes(bed.start, wake.start) : 0;
  return { napCount: naps.length, dayMinutes, nightMinutes, totalMinutes: dayMinutes + nightMinutes };
}

export type Reminder = {
  key: string;
  atMin: number;
  kind: "soon" | "now";
  item: "nap" | "bed";
  napIndex?: number;
};

export function buildReminders(plan: SleepPlan): Reminder[] {
  const out: Reminder[] = [];
  let napIdx = 0;
  for (const it of plan.items) {
    if (it.kind === "wake") continue;
    const index = it.kind === "nap" ? ++napIdx : undefined;
    const at = toMinutes(it.start);
    out.push({ key: `${it.id}-soon`, atMin: (at - plan.leadMinutes + DAY) % DAY, kind: "soon", item: it.kind, napIndex: index });
    out.push({ key: `${it.id}-now`, atMin: at, kind: "now", item: it.kind, napIndex: index });
  }
  return out;
}

/** بيتأكد من شكل الخطة قبل أي حفظ أو عرض */
export function sanitizePlan(raw: unknown): SleepPlan | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.templateId !== "string" || !getTemplate(r.templateId)) return null;
  if (!isHHMM(r.wakeTime)) return null;
  if (!Array.isArray(r.items) || r.items.length < 2 || r.items.length > 12) return null;

  const items: SleepItem[] = [];
  for (const it of r.items) {
    if (!it || typeof it !== "object") return null;
    const o = it as Record<string, unknown>;
    if (typeof o.id !== "string" || o.id.length > 12) return null;
    if (o.kind !== "wake" && o.kind !== "nap" && o.kind !== "bed") return null;
    if (!isHHMM(o.start)) return null;
    if (o.kind === "nap" && !isHHMM(o.end)) return null;
    items.push({
      id: o.id,
      kind: o.kind,
      start: o.start,
      ...(o.kind === "nap" ? { end: o.end as string } : {}),
    });
  }

  const lead = Number(r.leadMinutes);
  if (!LEAD_OPTIONS.includes(lead as (typeof LEAD_OPTIONS)[number])) return null;

  return {
    templateId: r.templateId,
    wakeTime: r.wakeTime,
    items,
    remindersEnabled: r.remindersEnabled === true,
    leadMinutes: lead,
  };
}

/** عمر الطفل بالشهور من تاريخ الميلاد "YYYY-MM-DD" */
export function monthsSince(birth: string, now: Date): number {
  const [y, m, d] = birth.split("-").map(Number);
  let months = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m);
  if (now.getDate() < d) months -= 1;
  return Math.max(0, months);
}

/** تاريخ اليوم بتوقيت الجهاز "YYYY-MM-DD" */
export function localISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}