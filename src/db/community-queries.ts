import { cache } from "react";
import { and, asc, desc, eq, inArray, isNull, lte, sql, type SQL } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./index";
import {
  comments, commentTips, pollOptions, pollVotes, postLikes, postSaves, posts, profiles, rooms, users,
} from "./schema";
import { getProfile } from "./sleep-queries";
import { monthsSince } from "../lib/sleep-logic";
import { resolveAvatar, type AvatarModeValue } from "../lib/avatar-url";
import type { ViewComment, ViewPost } from "../lib/community-types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUUID = (v: string) => UUID.test(v);

const firstName = (n: string | null) => (n ? n.trim().split(/\s+/)[0] : "");
export const displayName = (nickname: string | null, name: string | null) =>
  nickname?.trim() || firstName(name) || null;

/* ───── صورة المستخدمة الحالية (مرة واحدة في الطلب) ───── */
export const getMyAvatar = cache(async (userId: string) => {
  const [r] = await db
    .select({ mode: profiles.avatarMode, custom: profiles.avatarUrl, google: users.image })
    .from(users)
    .leftJoin(profiles, eq(profiles.userId, users.id))
    .where(eq(users.id, userId))
    .limit(1);
  const mode = (r?.mode ?? "letter") as AvatarModeValue;
  return {
    mode,
    src: resolveAvatar(mode, r?.google ?? null, r?.custom ?? null),
    googleSrc: resolveAvatar("google", r?.google ?? null, null),
    customSrc: resolveAvatar("custom", null, r?.custom ?? null),
  };
});

/* ───── الغرف (ثابتة، متكاشية) ───── */
export async function getRooms() {
  "use cache";
  cacheLife("days");
  cacheTag("rooms");
  return db.select().from(rooms).orderBy(rooms.minAgeMonths);
}

export async function getMyRoom(userId: string) {
  const p = await getProfile(userId);
  if (p?.lifeStage !== "baby" || !p.babyBirthDate) return null;
  const months = monthsSince(p.babyBirthDate, new Date());
  const all = await getRooms();
  return (
    all
      .filter((r) => r.slug !== "general" && r.minAgeMonths <= months && (r.maxAgeMonths === null || r.maxAgeMonths > months))
      .sort((a, b) => b.minAgeMonths - a.minAgeMonths)[0] ?? null
  );
}

export async function getPostingRoomId(userId: string): Promise<number | null> {
  const mine = await getMyRoom(userId);
  if (mine) return mine.id;
  return (await getRooms()).find((r) => r.slug === "general")?.id ?? null;
}

/* ───── أنواع الصفوف ───── */
type AvatarFields = { avatarMode: AvatarModeValue | null; avatarUrl: string | null; userImage: string | null };

type PostRow = AvatarFields & {
  id: string; kind: "question" | "poll" | "tip"; body: string; anonymous: boolean; createdAt: Date;
  authorId: string; nickname: string | null; userName: string | null;
  roomAr: string; roomEn: string; roomSlug: string;
  likes: number; commentCount: number; liked: boolean; saved: boolean; myVote: number | null;
};

type CommentRow = AvatarFields & {
  id: string; postId: string; parentId: string | null; body: string; anonymous: boolean; createdAt: Date;
  authorId: string; nickname: string | null; userName: string | null; tips: number; tipped: boolean;
};

/* ───── المنشورات: استعلام واحد فيه كل العدّادات ───── */
async function fetchPostRows(where: SQL | undefined, viewerId: string | null, limit: number): Promise<PostRow[]> {
  return db
    .select({
      id: posts.id, kind: posts.type, body: posts.body, anonymous: posts.isAnonymous, createdAt: posts.createdAt,
      authorId: posts.authorId, nickname: profiles.nickname, userName: users.name,
      avatarMode: profiles.avatarMode, avatarUrl: profiles.avatarUrl, userImage: users.image,
      roomAr: rooms.nameAr, roomEn: rooms.nameEn, roomSlug: rooms.slug,
      likes: sql<number>`(select count(*)::int from ${postLikes} where ${postLikes.postId} = ${posts.id})`,
      commentCount: sql<number>`(select count(*)::int from ${comments} where ${comments.postId} = ${posts.id})`,
      liked: viewerId
        ? sql<boolean>`exists(select 1 from ${postLikes} where ${postLikes.postId} = ${posts.id} and ${postLikes.userId} = ${viewerId})`
        : sql<boolean>`false`,
      saved: viewerId
        ? sql<boolean>`exists(select 1 from ${postSaves} where ${postSaves.postId} = ${posts.id} and ${postSaves.userId} = ${viewerId})`
        : sql<boolean>`false`,
      myVote: viewerId
        ? sql<number | null>`(select ${pollVotes.optionId} from ${pollVotes} where ${pollVotes.postId} = ${posts.id} and ${pollVotes.userId} = ${viewerId} limit 1)`
        : sql<number | null>`null`,
    })
    .from(posts)
    .innerJoin(users, eq(users.id, posts.authorId))
    .leftJoin(profiles, eq(profiles.userId, posts.authorId))
    .innerJoin(rooms, eq(rooms.id, posts.roomId))
    .where(where)
    .orderBy(desc(posts.createdAt))
    .limit(limit);
}

/* ───── التعليقات ───── */
function commentQuery(viewerId: string | null) {
  return db
    .select({
      id: comments.id, postId: comments.postId, parentId: comments.parentId, body: comments.body,
      anonymous: comments.isAnonymous, createdAt: comments.createdAt, authorId: comments.authorId,
      nickname: profiles.nickname, userName: users.name,
      avatarMode: profiles.avatarMode, avatarUrl: profiles.avatarUrl, userImage: users.image,
      tips: sql<number>`(select count(*)::int from ${commentTips} where ${commentTips.commentId} = ${comments.id})`,
      tipped: viewerId
        ? sql<boolean>`exists(select 1 from ${commentTips} where ${commentTips.commentId} = ${comments.id} and ${commentTips.userId} = ${viewerId})`
        : sql<boolean>`false`,
    })
    .from(comments)
    .innerJoin(users, eq(users.id, comments.authorId))
    .leftJoin(profiles, eq(profiles.userId, comments.authorId));
}

/* آخر تعليقين رئيسيين لكل منشور (معاينة الفيد) */
async function fetchPreviewComments(postIds: string[], viewerId: string | null, perPost: number): Promise<CommentRow[]> {
  const ranked = db
    .select({
      id: comments.id,
      rn: sql<number>`row_number() over (partition by ${comments.postId} order by ${comments.createdAt} desc)`.as("rn"),
    })
    .from(comments)
    .where(and(inArray(comments.postId, postIds), isNull(comments.parentId)))
    .as("ranked");

  return commentQuery(viewerId)
    .innerJoin(ranked, eq(ranked.id, comments.id))
    .where(lte(ranked.rn, perPost))
    .orderBy(asc(comments.createdAt));
}

async function fetchPollOptions(pollIds: string[]) {
  if (pollIds.length === 0) return [];
  return db
    .select({
      id: pollOptions.id, postId: pollOptions.postId, label: pollOptions.label,
      votes: sql<number>`(select count(*)::int from ${pollVotes} where ${pollVotes.optionId} = ${pollOptions.id})`,
    })
    .from(pollOptions)
    .where(inArray(pollOptions.postId, pollIds))
    .orderBy(pollOptions.sortOrder, pollOptions.id);
}

function toViewComment(c: CommentRow, viewerId: string | null): ViewComment {
  const mine = viewerId === c.authorId;
  return {
    id: c.id,
    parentId: c.parentId,
    body: c.body,
    createdAt: c.createdAt.toISOString(),
    author: c.anonymous
      ? { name: mine ? displayName(c.nickname, c.userName) : null, seed: c.id, href: null, anonymous: true, avatar: null }
      : {
          name: displayName(c.nickname, c.userName),
          seed: c.authorId,
          href: `/community/u/${c.authorId}`,
          anonymous: false,
          avatar: resolveAvatar(c.avatarMode, c.userImage, c.avatarUrl, 56),
        },
    mine,
    tips: c.tips,
    tipped: c.tipped,
  };
}

async function hydratePosts(rows: PostRow[], viewerId: string | null, previewCount: number): Promise<ViewPost[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const pollIds = rows.filter((r) => r.kind === "poll").map((r) => r.id);

  const [optionRows, previewRows] = await Promise.all([
    fetchPollOptions(pollIds),
    previewCount > 0 ? fetchPreviewComments(ids, viewerId, previewCount) : Promise.resolve([] as CommentRow[]),
  ]);

  const previews = new Map<string, ViewComment[]>();
  for (const c of previewRows) {
    previews.set(c.postId, [...(previews.get(c.postId) ?? []), toViewComment(c, viewerId)]);
  }

  return rows.map((r): ViewPost => {
    const mine = viewerId === r.authorId;
    const kind = r.kind === "poll" ? "poll" : "question";
    const opts = optionRows.filter((o) => o.postId === r.id);
    return {
      id: r.id,
      kind,
      body: r.body,
      createdAt: r.createdAt.toISOString(),
      author: r.anonymous
        ? { name: mine ? displayName(r.nickname, r.userName) : null, seed: r.id, href: null, anonymous: true, avatar: null }
        : {
            name: displayName(r.nickname, r.userName),
            seed: r.authorId,
            href: `/community/u/${r.authorId}`,
            anonymous: false,
            avatar: resolveAvatar(r.avatarMode, r.userImage, r.avatarUrl),
          },
      mine,
      room: r.roomSlug === "general" ? null : { ar: r.roomAr, en: r.roomEn },
      likes: r.likes,
      liked: r.liked,
      saved: r.saved,
      commentCount: r.commentCount,
      comments: previews.get(r.id) ?? [],
      poll:
        kind === "poll"
          ? {
              options: opts.map((o) => ({ id: o.id, label: o.label, votes: o.votes })),
              myVote: r.myVote ?? null,
              total: opts.reduce((s, o) => s + o.votes, 0),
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
  return hydratePosts(await fetchPostRows(where, viewerId, 30), viewerId, 2);
}

export async function getPost(id: string, viewerId: string | null): Promise<ViewPost | null> {
  if (!isUUID(id)) return null;
  const [post] = await hydratePosts(await fetchPostRows(eq(posts.id, id), viewerId, 1), viewerId, 0);
  return post ?? null;
}

export async function getComments(postId: string, viewerId: string | null): Promise<ViewComment[]> {
  if (!isUUID(postId)) return [];
  const rows = await commentQuery(viewerId)
    .where(eq(comments.postId, postId))
    .orderBy(asc(comments.createdAt))
    .limit(500);
  return rows.map((r) => toViewComment(r, viewerId));
}

/* ───── البروفايل ───── */
export async function getUserCard(userId: string) {
  if (!isUUID(userId)) return null;
  const [u] = await db
    .select({
      id: users.id, name: users.name, nickname: profiles.nickname,
      mode: profiles.avatarMode, custom: profiles.avatarUrl, google: users.image,
    })
    .from(users)
    .leftJoin(profiles, eq(profiles.userId, users.id))
    .where(eq(users.id, userId))
    .limit(1);
  return u
    ? {
        id: u.id,
        name: displayName(u.nickname, u.name),
        nickname: u.nickname,
        avatar: resolveAvatar(u.mode, u.google, u.custom, 136),
      }
    : null;
}

export async function getUserPosts(userId: string, viewerId: string | null, includeAnon: boolean) {
  const where = and(eq(posts.authorId, userId), includeAnon ? undefined : eq(posts.isAnonymous, false));
  return hydratePosts(await fetchPostRows(where, viewerId, 30), viewerId, 2);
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