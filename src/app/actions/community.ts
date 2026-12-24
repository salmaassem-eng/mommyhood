"use server";
import { and, count, eq, gt } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "../../auth";
import { db } from "../../db";
import {
  comments, commentTips, pollOptions, pollVotes, postLikes, postSaves, posts, profiles, reports,
} from "../../db/schema";
import { getComments, getPostingRoomId, isUUID } from "../../db/community-queries";
import { LIMITS, LINK_RE, type ActionResult, type ViewComment } from "../../lib/community-types";
import { violatesMedicalRule } from "../../lib/safety";

const fail = (error: Extract<ActionResult, { ok: false }>["error"]): ActionResult => ({ ok: false, error });
const norm = (s: unknown) =>
  typeof s === "string" ? s.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim() : "";

async function me() {
  const session = await auth();
  return session?.user?.id ?? null;
}

async function suspended(uid: string) {
  const [p] = await db.select({ s: profiles.suspendedAt }).from(profiles).where(eq(profiles.userId, uid)).limit(1);
  return !!p?.s;
}

const REPORT_REASONS = ["medical", "abuse", "spam", "other"];
const hourAgo = () => new Date(Date.now() - 3_600_000);

// منشور جديد أو محذوف: لازم يظهر في الفيد فبنعيد تحميل الصفحة الحالية
function refreshFeed() {
  revalidatePath("/[locale]/community", "page");
  revalidatePath("/[locale]/community/u/[id]", "page");
  revalidatePath("/[locale]/profile", "page");
}
// التعليقات: صفحة المنشور بس. الفيد بيتحدّث من الواجهة نفسها بدون إعادة تحميل.
function refreshPost() {
  revalidatePath("/[locale]/community/post/[id]", "page");
}

export async function createPost(input: {
  body: string; kind: "question" | "poll"; options?: string[]; anonymous?: boolean;
}): Promise<ActionResult> {
  const uid = await me();
  if (!uid) return fail("auth");

  const body = norm(input.body);
  if (!body || body.length > LIMITS.post) return fail("invalid");
  if (LINK_RE.test(body)) return fail("links");
  if (violatesMedicalRule(body)) return fail("medical");

  const kind = input.kind === "poll" ? "poll" : "question";
  let options: string[] = [];
  if (kind === "poll") {
    options = [...new Set((input.options ?? []).map(norm).filter(Boolean))];
    if (options.length < 2 || options.length > LIMITS.options) return fail("invalid");
    if (options.some((o) => o.length > LIMITS.option || LINK_RE.test(o))) return fail("invalid");
    if (options.some(violatesMedicalRule)) return fail("medical");
  }

  // الفحوصات التلاتة مع بعض بدل ورا بعض
  const [isSuspended, [recent], roomId] = await Promise.all([
    suspended(uid),
    db.select({ n: count() }).from(posts).where(and(eq(posts.authorId, uid), gt(posts.createdAt, hourAgo()))),
    getPostingRoomId(uid),
  ]);
  if (isSuspended) return fail("suspended");
  if ((recent?.n ?? 0) >= LIMITS.postsPerHour) return fail("rate");
  if (!roomId) return fail("setup");

  const [row] = await db
    .insert(posts)
    .values({ roomId, authorId: uid, type: kind, body, isAnonymous: input.anonymous === true })
    .returning({ id: posts.id });
  if (kind === "poll") {
    await db.insert(pollOptions).values(options.map((label, i) => ({ postId: row.id, label, sortOrder: i })));
  }
  refreshFeed();
  return { ok: true, id: row.id };
}

export async function deletePost(id: string): Promise<ActionResult> {
  const uid = await me();
  if (!uid) return fail("auth");
  if (!isUUID(id)) return fail("invalid");
  await db.delete(posts).where(and(eq(posts.id, id), eq(posts.authorId, uid)));
  refreshFeed();
  return { ok: true };
}

export async function addComment(input: {
  postId: string; body: string; anonymous?: boolean; parentId?: string;
}): Promise<ActionResult> {
  const uid = await me();
  if (!uid) return fail("auth");

  const body = norm(input.body);
  if (!isUUID(input.postId) || !body || body.length > LIMITS.comment) return fail("invalid");
  if (input.parentId && !isUUID(input.parentId)) return fail("invalid");
  if (LINK_RE.test(body)) return fail("links");
  if (violatesMedicalRule(body)) return fail("medical");

  const [isSuspended, [recent], [post], parentRows] = await Promise.all([
    suspended(uid),
    db.select({ n: count() }).from(comments).where(and(eq(comments.authorId, uid), gt(comments.createdAt, hourAgo()))),
    db.select({ id: posts.id }).from(posts).where(eq(posts.id, input.postId)).limit(1),
    input.parentId
      ? db.select({ postId: comments.postId, parentId: comments.parentId }).from(comments).where(eq(comments.id, input.parentId)).limit(1)
      : Promise.resolve(null),
  ]);
  if (isSuspended) return fail("suspended");
  if ((recent?.n ?? 0) >= LIMITS.commentsPerHour) return fail("rate");
  if (!post) return fail("invalid");

  let parentId: string | null = null;
  if (input.parentId) {
    const parent = parentRows?.[0];
    if (!parent || parent.postId !== input.postId) return fail("invalid");
    parentId = parent.parentId ?? input.parentId; // الردود بمستوى واحد
  }

  const [row] = await db
    .insert(comments)
    .values({ postId: input.postId, authorId: uid, parentId, body, isAnonymous: input.anonymous === true })
    .returning({ id: comments.id });
  refreshPost();
  return { ok: true, id: row.id };
}

export async function deleteComment(id: string): Promise<ActionResult> {
  const uid = await me();
  if (!uid) return fail("auth");
  if (!isUUID(id)) return fail("invalid");
  await db.delete(comments).where(and(eq(comments.id, id), eq(comments.authorId, uid)));
  refreshPost();
  return { ok: true };
}

export async function loadComments(postId: string): Promise<ViewComment[]> {
  if (!isUUID(postId)) return [];
  return getComments(postId, await me());
}

async function toggle(kind: "like" | "save", postId: string): Promise<ActionResult> {
  const uid = await me();
  if (!uid) return fail("auth");
  if (!isUUID(postId)) return fail("invalid");
  const table = kind === "like" ? postLikes : postSaves;
  const [existing] = await db.select({ id: table.postId }).from(table)
    .where(and(eq(table.postId, postId), eq(table.userId, uid))).limit(1);
  if (existing) {
    await db.delete(table).where(and(eq(table.postId, postId), eq(table.userId, uid)));
  } else {
    await db.insert(table).values({ postId, userId: uid }).onConflictDoNothing();
  }
  return { ok: true };
}
export const toggleLike = async (postId: string) => toggle("like", postId);
export const toggleSave = async (postId: string) => toggle("save", postId);

export async function toggleTip(commentId: string): Promise<ActionResult> {
  const uid = await me();
  if (!uid) return fail("auth");
  if (!isUUID(commentId)) return fail("invalid");
  const [c] = await db.select({ author: comments.authorId }).from(comments).where(eq(comments.id, commentId)).limit(1);
  if (!c || c.author === uid) return fail("invalid"); // مينفعش تدّي نفسك
  const [existing] = await db.select({ id: commentTips.commentId }).from(commentTips)
    .where(and(eq(commentTips.commentId, commentId), eq(commentTips.userId, uid))).limit(1);
  if (existing) {
    await db.delete(commentTips).where(and(eq(commentTips.commentId, commentId), eq(commentTips.userId, uid)));
  } else {
    await db.insert(commentTips).values({ commentId, userId: uid }).onConflictDoNothing();
  }
  return { ok: true };
}

export async function votePoll(postId: string, optionId: number): Promise<ActionResult> {
  const uid = await me();
  if (!uid) return fail("auth");
  if (!isUUID(postId) || !Number.isInteger(optionId)) return fail("invalid");
  const [opt] = await db.select({ id: pollOptions.id }).from(pollOptions)
    .where(and(eq(pollOptions.id, optionId), eq(pollOptions.postId, postId))).limit(1);
  if (!opt) return fail("invalid");
  // مفتاح (postId, userId): صوت واحد لكل أم
  await db.insert(pollVotes).values({ postId, userId: uid, optionId }).onConflictDoNothing();
  return { ok: true };
}

export async function reportContent(input: { type: "post" | "comment"; id: string; reason?: string }): Promise<ActionResult> {
  const uid = await me();
  if (!uid) return fail("auth");
  if ((input.type !== "post" && input.type !== "comment") || !isUUID(input.id)) return fail("invalid");
  const reason = input.reason && REPORT_REASONS.includes(input.reason) ? input.reason : null;
  await db
    .insert(reports)
    .values({ reporterId: uid, targetType: input.type, targetId: input.id, reason })
    .onConflictDoNothing();
  return { ok: true };
}

export async function updateNickname(name: string): Promise<ActionResult> {
  const uid = await me();
  if (!uid) return fail("auth");
  const nickname = norm(name);
  const empty = nickname === "";
  if (!empty && (nickname.length < 2 || nickname.length > LIMITS.nickname || LINK_RE.test(nickname))) {
    return fail("invalid");
  }
  const value = empty ? null : nickname; // فاضي = نرجع لاسم جوجل
  await db
    .insert(profiles)
    .values({ userId: uid, nickname: value })
    .onConflictDoUpdate({ target: profiles.userId, set: { nickname: value } });
  revalidatePath("/", "layout"); // عشان الاسم يتحدّث في الهيدر
  return { ok: true };
}