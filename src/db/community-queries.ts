import { and, count, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { db } from "./index";
import {
  commentTips, comments, pollOptions, pollVotes, postLikes, postSaves, posts, profiles, rooms, users,
} from "./schema";
import { monthsSince } from "../lib/sleep-logic";
import type { ViewComment, ViewPost } from "../lib/community-types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUUID = (v: string) => UUID.test(v);

const firstName = (n: string | null) => (n ? n.trim().split(/\s+/)[0] : "");
export const displayName = (nickname: string | null, name: string | null) =>
  nickname?.trim() || firstName(name) || null;

const none = <T>() => Promise.resolve([] as T[]);

/* ───── الغرف ───── */
export async function getMyRoom(userId: string) {
  const [p] = await db
    .select({ birth: profiles.babyBirthDate, stage: profiles.lifeStage })
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1);
  if (p?.stage === "baby" && p.birth) {
    const m = monthsSince(p.birth, new Date());
    const [room] = await db
      .select()
      .from(rooms)
      .where(
        and(
          sql`${rooms.slug} <> 'general'`,
          sql`${rooms.minAgeMonths} <= ${m}`,
          sql`(${rooms.maxAgeMonths} is null or ${rooms.maxAgeMonths} > ${m})`,
        ),
      )
      .orderBy(desc(rooms.minAgeMonths))
      .limit(1);
    if (room) return room;
  }
  return null;
}

export async function getPostingRoomId(userId: string): Promise<number | null> {
  const mine = await getMyRoom(userId);
  if (mine) return mine.id;
  const [g] = await db.select({ id: rooms.id }).from(rooms).where(eq(rooms.slug, "general")).limit(1);
  return g?.id ?? null;
}

/* ───── صفوف خام ───── */
type PostRow = {
  id: string; kind: "question" | "poll" | "tip"; body: string; anonymous: boolean; createdAt: Date;
  authorId: string; nickname: string | null; userName: string | null;
  roomAr: string; roomEn: string; roomSlug: string;
};
type CommentRow = {
  id: string; postId: string; body: string; anonymous: boolean; createdAt: Date;
  authorId: string; nickname: string | null; userName: string | null;
};

async function fetchPostRows(where: SQL | undefined, limit: number): Promise<PostRow[]> {
  return db
    .select({
      id: posts.id, kind: posts.type, body: posts.body, anonymous: posts.isAnonymous, createdAt: posts.createdAt,
      authorId: posts.authorId, nickname: profiles.nickname, userName: users.name,
      roomAr: rooms.nameAr, roomEn: rooms.nameEn, roomSlug: rooms.slug,
    })
    .from(posts)
    .innerJoin(users, eq(users.id, posts.authorId))
    .leftJoin(profiles, eq(profiles.userId, posts.authorId))
    .innerJoin(rooms, eq(rooms.id, posts.roomId))
    .where(where)
    .orderBy(desc(posts.createdAt))
    .limit(limit);
}

async function fetchComments(postIds: string[], limit: number): Promise<CommentRow[]> {
  return db
    .select({
      id: comments.id, postId: comments.postId, body: comments.body, anonymous: comments.isAnonymous,
      createdAt: comments.createdAt, authorId: comments.authorId, nickname: profiles.nickname, userName: users.name,
    })
    .from(comments)
    .innerJoin(users, eq(users.id, comments.authorId))
    .leftJoin(profiles, eq(profiles.userId, comments.authorId))
    .where(inArray(comments.postId, postIds))
    .orderBy(comments.createdAt)
    .limit(limit);
}

async function toViewComments(rows: CommentRow[], viewerId: string | null): Promise<ViewComment[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const [tipRows, mineRows] = await Promise.all([
    db.select({ id: commentTips.commentId, n: count() }).from(commentTips)
      .where(inArray(commentTips.commentId, ids)).groupBy(commentTips.commentId),
    viewerId
      ? db.select({ id: commentTips.commentId }).from(commentTips)
          .where(and(inArray(commentTips.commentId, ids), eq(commentTips.userId, viewerId)))
      : none<{ id: string }>(),
  ]);
  const tips = new Map(tipRows.map((r) => [r.id, r.n]));
  const mineTips = new Set(mineRows.map((r) => r.id));

  return rows.map((c) => {
    const mine = viewerId === c.authorId;
    return {
      id: c.id,
      body: c.body,
      createdAt: c.createdAt.toISOString(),
      author: c.anonymous
        ? { name: mine ? displayName(c.nickname, c.userName) : null, seed: c.id, href: null, anonymous: true }
        : { name: displayName(c.nickname, c.userName), seed: c.authorId, href: `/community/u/${c.authorId}`, anonymous: false },
      mine,
      tips: tips.get(c.id) ?? 0,
      tipped: mineTips.has(c.id),
    };
  });
}

async function hydratePosts(rows: PostRow[], viewerId: string | null, previewCount: number): Promise<ViewPost[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);

  const [likeRows, commentCountRows, myLikeRows, mySaveRows, optionRows, voteRows, myVoteRows, commentRows] =
    await Promise.all([
      db.select({ id: postLikes.postId, n: count() }).from(postLikes)
        .where(inArray(postLikes.postId, ids)).groupBy(postLikes.postId),
      db.select({ id: comments.postId, n: count() }).from(comments)
        .where(inArray(comments.postId, ids)).groupBy(comments.postId),
      viewerId
        ? db.select({ id: postLikes.postId }).from(postLikes)
            .where(and(inArray(postLikes.postId, ids), eq(postLikes.userId, viewerId)))
        : none<{ id: string }>(),
      viewerId
        ? db.select({ id: postSaves.postId }).from(postSaves)
            .where(and(inArray(postSaves.postId, ids), eq(postSaves.userId, viewerId)))
        : none<{ id: string }>(),
      db.select().from(pollOptions).where(inArray(pollOptions.postId, ids))
        .orderBy(pollOptions.sortOrder, pollOptions.id),
      db.select({ id: pollVotes.optionId, n: count() }).from(pollVotes)
        .where(inArray(pollVotes.postId, ids)).groupBy(pollVotes.optionId),
      viewerId
        ? db.select({ postId: pollVotes.postId, optionId: pollVotes.optionId }).from(pollVotes)
            .where(and(inArray(pollVotes.postId, ids), eq(pollVotes.userId, viewerId)))
        : none<{ postId: string; optionId: number }>(),
      previewCount > 0 ? fetchComments(ids, 400) : none<CommentRow>(),
    ]);

  // آخر معاينة تعليقات لكل منشور
  const byPost = new Map<string, CommentRow[]>();
  for (const c of commentRows) byPost.set(c.postId, [...(byPost.get(c.postId) ?? []), c]);
  const chosen = [...byPost.values()].flatMap((list) => list.slice(-previewCount));
  const viewComments = await toViewComments(chosen, viewerId);
  const viewById = new Map(viewComments.map((c) => [c.id, c]));

  const likes = new Map(likeRows.map((r) => [r.id, r.n]));
  const commentCounts = new Map(commentCountRows.map((r) => [r.id, r.n]));
  const myLikes = new Set(myLikeRows.map((r) => r.id));
  const mySaves = new Set(mySaveRows.map((r) => r.id));
  const votes = new Map(voteRows.map((r) => [r.id, r.n]));
  const myVotes = new Map(myVoteRows.map((r) => [r.postId, r.optionId]));

  return rows.map((r): ViewPost => {
    const mine = viewerId === r.authorId;
    const opts = optionRows.filter((o) => o.postId === r.id);
    const kind = r.kind === "poll" ? "poll" : "question";
    return {
      id: r.id,
      kind,
      body: r.body,
      createdAt: r.createdAt.toISOString(),
      author: r.anonymous
        ? { name: mine ? displayName(r.nickname, r.userName) : null, seed: r.id, href: null, anonymous: true }
        : { name: displayName(r.nickname, r.userName), seed: r.authorId, href: `/community/u/${r.authorId}`, anonymous: false },
      mine,
      room: r.roomSlug === "general" ? null : { ar: r.roomAr, en: r.roomEn },
      likes: likes.get(r.id) ?? 0,
      liked: myLikes.has(r.id),
      saved: mySaves.has(r.id),
      commentCount: commentCounts.get(r.id) ?? 0,
      comments: (byPost.get(r.id) ?? []).slice(-previewCount).map((c) => viewById.get(c.id)!).filter(Boolean),
      poll:
        kind === "poll"
          ? {
              options: opts.map((o) => ({ id: o.id, label: o.label, votes: votes.get(o.id) ?? 0 })),
              myVote: myVotes.get(r.id) ?? null,
              total: opts.reduce((s, o) => s + (votes.get(o.id) ?? 0), 0),
            }
          : undefined,
    };
  });
}

/* ───── الاستعلامات العامة ───── */
export type FeedTab = "all" | "room" | "question" | "poll" | "saved";

export async function getFeed(opts: {
  viewerId: string | null; tab: FeedTab; roomSlug?: string | null;
}): Promise<ViewPost[]> {
  const { viewerId, tab } = opts;
  let where: SQL | undefined;
  if (tab === "question") where = eq(posts.type, "question");
  else if (tab === "poll") where = eq(posts.type, "poll");
  else if (tab === "room") {
    if (!opts.roomSlug) return [];
    where = eq(rooms.slug, opts.roomSlug);
  } else if (tab === "saved") {
    if (!viewerId) return [];
    where = inArray(posts.id, db.select({ id: postSaves.postId }).from(postSaves).where(eq(postSaves.userId, viewerId)));
  }
  return hydratePosts(await fetchPostRows(where, 30), viewerId, 2);
}

export async function getPost(id: string, viewerId: string | null): Promise<ViewPost | null> {
  if (!isUUID(id)) return null;
  const [post] = await hydratePosts(await fetchPostRows(eq(posts.id, id), 1), viewerId, 0);
  return post ?? null;
}

export async function getComments(postId: string, viewerId: string | null): Promise<ViewComment[]> {
  if (!isUUID(postId)) return [];
  return toViewComments(await fetchComments([postId], 500), viewerId);
}

/* ───── البروفايل ───── */
export async function getUserCard(userId: string) {
  if (!isUUID(userId)) return null;
  const [u] = await db
    .select({ id: users.id, name: users.name, nickname: profiles.nickname })
    .from(users)
    .leftJoin(profiles, eq(profiles.userId, users.id))
    .where(eq(users.id, userId))
    .limit(1);
  return u ? { id: u.id, name: displayName(u.nickname, u.name), nickname: u.nickname } : null;
}

export async function getProfileStats(userId: string, includeAnon: boolean) {
  const [[p], [c], [h]] = await Promise.all([
    db.select({ n: count() }).from(posts)
      .where(and(eq(posts.authorId, userId), includeAnon ? undefined : eq(posts.isAnonymous, false))),
    db.select({ n: count() }).from(comments)
      .where(and(eq(comments.authorId, userId), includeAnon ? undefined : eq(comments.isAnonymous, false))),
    db.select({ n: count() }).from(commentTips)
      .innerJoin(comments, eq(comments.id, commentTips.commentId))
      .where(and(eq(comments.authorId, userId), includeAnon ? undefined : eq(comments.isAnonymous, false))),
  ]);
  return { posts: p?.n ?? 0, comments: c?.n ?? 0, helpful: h?.n ?? 0 };
}

export async function getUserPosts(userId: string, viewerId: string | null, includeAnon: boolean) {
  const where = and(eq(posts.authorId, userId), includeAnon ? undefined : eq(posts.isAnonymous, false));
  return hydratePosts(await fetchPostRows(where, 30), viewerId, 2);
}

export async function getUserComments(userId: string, includeAnon: boolean) {
  const rows = await db
    .select({
      id: comments.id, body: comments.body, anonymous: comments.isAnonymous,
      createdAt: comments.createdAt, postId: comments.postId, postBody: posts.body,
    })
    .from(comments)
    .innerJoin(posts, eq(posts.id, comments.postId))
    .where(and(eq(comments.authorId, userId), includeAnon ? undefined : eq(comments.isAnonymous, false)))
    .orderBy(desc(comments.createdAt))
    .limit(40);
  return rows.map((r) => ({
    id: r.id, body: r.body, anonymous: r.anonymous, createdAt: r.createdAt.toISOString(),
    postId: r.postId, postSnippet: r.postBody.length > 90 ? `${r.postBody.slice(0, 90)}...` : r.postBody,
  }));
}