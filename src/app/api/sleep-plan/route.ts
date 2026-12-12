import { auth } from "../../../auth";
import { getSleepPlan } from "../../../db/sleep-queries";

export async function GET() {
  const session = await auth();
  const plan = session?.user?.id ? await getSleepPlan(session.user.id) : null;
  return Response.json({ plan }, { headers: { "Cache-Control": "no-store" } });
}