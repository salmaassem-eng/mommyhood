import { connection } from "next/server";
import { auth } from "../../auth";
import { getProfile } from "../../db/sleep-queries";
import { OnboardingModal } from "./onboarding-modal";

export async function OnboardingGate() {
  await connection();
  const session = await auth(); // بيقرا الكوكيز، فالـ layout لافّه في Suspense
  if (!session?.user?.id) return null;
  const profile = await getProfile(session.user.id);
  return <OnboardingModal autoOpen={!profile?.lifeStage} />;
}
