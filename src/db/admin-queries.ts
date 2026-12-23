import { and, count, desc, eq, inArray, isNotNull, isNull, max } from "drizzle-orm";
import { db } from "./index";
import { comments, posts, profiles, reports, users } from "./schema";

async function fetchPosts(ids: string[]) {
  if (ids.length === 0) return [];
  return db
    .select({
      id: posts.id, body: posts.body, anonymous: posts.isAnonymous,
      authorId: posts.authorId, name: users.name, email: users.email,
    })
    .from(posts)
    .innerJoin(users, eq(users.id, posts.authorId))
    .where(inArray(posts.id, ids));
}

async function fetchComments(ids: string[]) {
  if (ids.length === 0) return [];
  return db
    .select({
      id: comments.id, body: comments.body, postId: comments.postId, anonymous: comments.isAnonymous,
      authorId: comments.authorId, name: users.name, email: users.email,
    })
    .from(comments)
    .innerJoin(users, eq(users.id, comments.authorId))
    .where(inArray(comments.id, ids));
}

export async function getOpenReports() {
  const groups = await db
    .select({ type: reports.targetType, id: reports.targetId, count: count(), last: max(reports.createdAt) })
    .from(reports)
    .where(isNull(reports.resolvedAt))
    .groupBy(reports.targetType, reports.targetId)
    .orderBy(desc(count()), desc(max(reports.createdAt)))
    .limit(50);
  if (groups.length === 0) return [];

  const allIds = groups.map((g) => g.id);
  const [postRows, commentRows, reasonRows] = await Promise.all([
    fetchPosts(groups.filter((g) => g.type === "post").map((g) => g.id)),
    fetchComments(groups.filter((g) => g.type === "comment").map((g) => g.id)),
    db
      .select({ id: reports.targetId, reason: reports.reason, n: count() })
      .from(reports)
      .where(and(isNull(reports.resolvedAt), inArray(reports.targetId, allIds)))
      .groupBy(reports.targetId, reports.reason),
  ]);

  return groups.map((g) => {
    const p = g.type === "post" ? postRows.find((x) => x.id === g.id) : null;
    const c = g.type === "comment" ? commentRows.find((x) => x.id === g.id) : null;
    const row = p ?? c;
    return {
      type: g.type as "post" | "comment",
      id: g.id,
      count: g.count,
      reasons: reasonRows.filter((r) => r.id === g.id).map((r) => ({ reason: r.reason, n: r.n })),
      content: row
        ? {
            body: row.body,
            postId: p ? p.id : c!.postId,
            authorName: row.name,
            authorEmail: row.email,
            anonymous: row.anonymous,
          }
        : null,
    };
  });
}

export async function getSuspendedUsers() {
  return db
    .select({ id: profiles.userId, name: users.name, email: users.email })
    .from(profiles)
    .innerJoin(users, eq(users.id, profiles.userId))
    .where(isNotNull(profiles.suspendedAt));
}