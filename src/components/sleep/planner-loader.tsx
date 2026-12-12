import { auth } from "../../auth";
import { getProfile, getSleepPlan } from "../../db/sleep-queries";
import { monthsSince } from "../../lib/sleep-logic";
import { SleepPlanner } from "./sleep-planner.tsx";

export async function PlannerLoader({ locale }: { locale: string }) {
  const session = await auth(); // بيقرا الكوكيز
  const userId = session?.user?.id;
  const [profile, savedPlan] = userId
    ? await Promise.all([getProfile(userId), getSleepPlan(userId)])
    : [null, null];

  const ageMonths =
    profile?.lifeStage === "baby" && profile.babyBirthDate
      ? monthsSince(profile.babyBirthDate, new Date())
      : null;

  return (
    <SleepPlanner
      locale={locale}
      signedIn={!!userId}
      lifeStage={profile?.lifeStage ?? null}
      pregnancyMonth={profile?.pregnancyMonth ?? null}
      ageMonths={ageMonths}
      savedPlan={savedPlan}
    />
  );
}