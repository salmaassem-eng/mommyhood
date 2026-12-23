export const LIMITS = {
  post: 1500, comment: 800, option: 60, options: 4,
  postsPerHour: 10, commentsPerHour: 30, nickname: 24,
} as const;

export const LINK_RE = /https?:\/\/|www\./i;

export type Author = {
  name: string | null; seed: string; href: string | null; anonymous: boolean; avatar: string | null;
};

export const ERROR_KEYS = {
  auth: "errAuth", invalid: "errInvalid", rate: "errRate", links: "errLinks",
  setup: "errSetup", medical: "errMedical", suspended: "errSuspended",
} as const;

export type ActionResult =
  | { ok: true; id?: string }
  | { ok: false; error: keyof typeof ERROR_KEYS };

export type ViewComment = {
  id: string;
  parentId: string | null;
  body: string;
  createdAt: string;
  author: Author;
  mine: boolean;
  tips: number;
  tipped: boolean;
};

export type ViewPost = {
  id: string;
  kind: "question" | "poll";
  body: string;
  createdAt: string;
  author: Author;
  mine: boolean;
  room: { ar: string; en: string } | null;
  likes: number;
  liked: boolean;
  saved: boolean;
  commentCount: number;
  comments: ViewComment[]; // معاينة في القايمة
  poll?: { options: { id: number; label: string; votes: number }[]; myVote: number | null; total: number };
};

export function authorLabel(
  a: Author, mine: boolean, s: { anonMine: string; anonMom: string; mom: string },
) {
  if (a.anonymous) return mine ? s.anonMine : s.anonMom;
  return a.name ?? s.mom;
}