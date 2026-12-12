"use server";
import { and, eq } from "drizzle-orm";
import { db } from "../../db";
import { profiles, savedPlans } from "../../db/schema";
import { requireUser } from "../../lib/require-user";
import { sanitizePlan, type SleepPlan } from "../../lib/sleep-logic";

export async function saveSleepPlan(raw: SleepPlan) {
  const user = await requireUser();
  const plan = sanitizePlan(raw);
  if (!plan) return { ok: false as const };

  await db
    .delete(savedPlans)
    .where(and(eq(savedPlans.userId, user.id), eq(savedPlans.type, "sleep")));
  await db.insert(savedPlans).values({
    userId: user.id,
    type: "sleep",
    input: { templateId: plan.templateId, wakeTime: plan.wakeTime, leadMinutes: plan.leadMinutes },
    schedule: { items: plan.items },
    remindersEnabled: plan.remindersEnabled,
  });
  return { ok: true as const, plan };
}

export async function saveOnboarding(input: {
  stage: "planning" | "pregnant" | "baby";
  birthDate?: string;
  pregnancyMonth?: number;
}) {
  const user = await requireUser();
  const { stage } = input;
  if (stage !== "planning" && stage !== "pregnant" && stage !== "baby") return { ok: false as const };

  let babyBirthDate: string | null = null;
  let pregnancyMonth: number | null = null;
  let dueDate: string | null = null;

  if (stage === "baby") {
    const d = input.birthDate;
    if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return { ok: false as const };
    const t = Date.parse(`${d}T00:00:00Z`);
    if (Number.isNaN(t) || t > Date.now() + 86_400_000 || d < "2015-01-01") return { ok: false as const };
    babyBirthDate = d;
  }

  if (stage === "pregnant") {
    const m = Number(input.pregnancyMonth);
    if (!Number.isInteger(m) || m < 1 || m > 9) return { ok: false as const };
    pregnancyMonth = m;
    const weeksNow = (m - 0.5) * 4.35; // منتصف الشهر تقريبًا
    const daysLeft = Math.max(0, Math.round((40 - weeksNow) * 7));
    dueDate = new Date(Date.now() + daysLeft * 86_400_000).toISOString().slice(0, 10);
  }

  const values = { lifeStage: stage, babyBirthDate, pregnancyMonth, dueDate, onboardedAt: new Date() };
  await db
    .insert(profiles)
    .values({ userId: user.id, ...values })
    .onConflictDoUpdate({ target: profiles.userId, set: values });
  return { ok: true as const };
}