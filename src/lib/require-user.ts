import { auth } from "../auth";

export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("UNAUTHENTICATED");
  return session.user; // الواجهة تمسك الخطأ وتفتح نافذة "سجلي بجوجل"
}