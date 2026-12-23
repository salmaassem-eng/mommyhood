import { and, desc, eq } from "drizzle-orm";
import { db } from "./index";
import { profiles, savedPlans } from "./schema";
import { sanitizePlan, type SleepPlan } from "../lib/sleep-logic";
import { cache } from "react";

export const getProfile = cache(async (userId: string) => {
  const [p] = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  return p ?? null;
});

export const getSleepPlan = cache(async (userId: string): Promise<SleepPlan | null> => {
  const [row] = await db
    .select()
    .from(savedPlans)
    .where(and(eq(savedPlans.userId, userId), eq(savedPlans.type, "sleep")))
    .orderBy(desc(savedPlans.createdAt))
    .limit(1);
  if (!row) return null;
  return sanitizePlan({
    ...row.input,
    items: (row.schedule as { items?: unknown }).items,
    remindersEnabled: row.remindersEnabled,
  });
});