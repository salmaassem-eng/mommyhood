"use server";
import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "../../auth";
import { db } from "../../db";
import { comments, posts, profiles, reports } from "../../db/schema";
import { isUUID } from "../../db/community-queries";
import { isAdminEmail } from "../../lib/admin";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id || !isAdminEmail(session.user.email)) throw new Error("FORBIDDEN");
}

const valid = (type: string, id: string) => (type === "post" || type === "comment") && isUUID(id);

async function resolve(type: string, id: string) {
  await db
    .update(reports)
    .set({ resolvedAt: new Date() })
    .where(and(eq(reports.targetType, type), eq(reports.targetId, id), isNull(reports.resolvedAt)));
}

function refresh() {
  revalidatePath("/[locale]/admin/reports", "page");
  revalidatePath("/[locale]/community", "page");
  revalidatePath("/[locale]/community/post/[id]", "page");
}

export async function dismissReport(type: string, id: string): Promise<void> {
  await requireAdmin();
  if (!valid(type, id)) return;
  await resolve(type, id);
  refresh();
}

export async function removeReported(type: string, id: string): Promise<void> {
  await requireAdmin();
  if (!valid(type, id)) return;
  if (type === "post") await db.delete(posts).where(eq(posts.id, id));
  else await db.delete(comments).where(eq(comments.id, id));
  await resolve(type, id);
  refresh();
}

/** بتحذف المحتوى وبتوقف صاحبته عن النشر */
export async function suspendAuthor(type: string, id: string): Promise<void> {
  await requireAdmin();
  if (!valid(type, id)) return;
  const [row] =
    type === "post"
      ? await db.select({ a: posts.authorId }).from(posts).where(eq(posts.id, id)).limit(1)
      : await db.select({ a: comments.authorId }).from(comments).where(eq(comments.id, id)).limit(1);
  if (row) {
    await db
      .insert(profiles)
      .values({ userId: row.a, suspendedAt: new Date() })
      .onConflictDoUpdate({ target: profiles.userId, set: { suspendedAt: new Date() } });
  }
  await removeReported(type, id);
}

export async function unsuspendUser(userId: string): Promise<void> {
  await requireAdmin();
  if (!isUUID(userId)) return;
  await db.update(profiles).set({ suspendedAt: null }).where(eq(profiles.userId, userId));
  refresh();
}