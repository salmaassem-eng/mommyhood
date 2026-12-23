"use client";
import {
  useCallback,
  useRef,
  useState,
  useTransition,
  type RefObject,
} from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Bookmark,
  Check,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Share2,
} from "lucide-react";
import { Link, useRouter } from "../../i18n/navigation";
import {
  authorLabel,
  ERROR_KEYS,
  type ViewComment,
  type ViewPost,
} from "../../lib/community-types";
import { useDismiss } from "../../lib/use-dismiss";
import {
  addComment,
  deletePost,
  loadComments,
  reportContent,
  toggleLike,
  toggleSave,
  votePoll,
} from "../../app/actions/community";
import { Avatar } from "./avatar";
import { CommentThread } from "./comment-thread";
import { TimeAgo } from "./time-ago";

function QuickComment({
  postId,
  signedIn,
  inputRef,
  onNeedSignIn,
  onSent,
}: {
  postId: string;
  signedIn: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onNeedSignIn: () => void;
  onSent: () => void;
}) {
  const t = useTranslations("Community");
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function send() {
    if (!signedIn) return onNeedSignIn();
    if (!text.trim()) return;
    setError(null);
    startTransition(async () => {
      try {
        const res = await addComment({ postId, body: text });
        if (res.ok) {
          setText("");
          onSent();
        } else {
          setError(t(ERROR_KEYS[res.error]));
        }
      } catch {
        setError(t("errGeneric"));
      }
    });
  }

  return (
    <div className="mt-[12px]">
      <div className="flex items-center gap-[8px]">
        <input
          ref={inputRef}
          dir="auto"
          value={text}
          maxLength={800}
          readOnly={!signedIn}
          onFocus={() => !signedIn && onNeedSignIn()}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder={t("quickComment")}
          className="min-w-0 flex-1 rounded-full border-[1px] border-[#F5ECE6] bg-[#FDF8F5] px-[14px] py-[9px] text-[14px] outline-none focus:border-[#E88D67]"
        />
        <button
          type="button"
          disabled={!text.trim() || pending}
          onClick={send}
          className="shrink-0 rounded-full bg-[#E88D67] px-[18px] py-[9px] text-[14px] text-white disabled:opacity-50"
        >
          {pending ? t("sending") : t("send")}
        </button>
      </div>
      {error && <p className="mt-[6px] text-[13px] text-[#D96B6B]">{error}</p>}
    </div>
  );
}

type LocalState = {
  liked: boolean;
  likes: number;
  saved: boolean;
  vote: number | null;
};

export function PostCard({
  post,
  signedIn,
  detail = false,
}: {
  post: ViewPost;
  signedIn: boolean;
  detail?: boolean;
}) {
  const t = useTranslations("Community");
  const locale = useLocale();
  const router = useRouter();
  const [state, setState] = useState<LocalState>({
    liked: post.liked,
    likes: post.likes,
    saved: post.saved,
    vote: post.poll?.myVote ?? null,
  });
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [hint, setHint] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reported, setReported] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [full, setFull] = useState<ViewComment[] | null>(null);
  const [loadingAll, setLoadingAll] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setMenu(false);
    setConfirm(false);
  }, []);
  useDismiss(menuRef, menu, closeMenu);

  const label = authorLabel(post.author, post.mine, {
    anonMine: t("anonymousMine"),
    anonMom: t("anonymousMom"),
    mom: t("mom"),
  });
  const guard = (fn: () => void) => (signedIn ? fn() : setHint(true));

  // تحديث فوري في الواجهة، وبنرجّع الحالة القديمة لو السيرفر رفض
  function optimistic(next: LocalState, run: () => Promise<{ ok: boolean }>) {
    const prev = state;
    setState(next);
    run()
      .then((r) => {
        if (!r.ok) setState(prev);
      })
      .catch(() => setState(prev));
  }
  const like = () =>
    guard(() =>
      optimistic(
        {
          ...state,
          liked: !state.liked,
          likes: state.likes + (state.liked ? -1 : 1),
        },
        () => toggleLike(post.id),
      ),
    );
  const save = () =>
    guard(() =>
      optimistic({ ...state, saved: !state.saved }, () => toggleSave(post.id)),
    );
  const vote = (optionId: number) =>
    guard(() => {
      if (state.vote !== null) return;
      optimistic({ ...state, vote: optionId }, () =>
        votePoll(post.id, optionId),
      );
    });

  function focusComment() {
    if (!signedIn) return setHint(true);
    inputRef.current?.focus();
    inputRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  async function fetchAll() {
    setLoadingAll(true);
    try {
      setFull(await loadComments(post.id));
    } catch {
      /* هنعرض المعاينة بس */
    } finally {
      setLoadingAll(false);
    }
  }
  function toggleAll() {
    if (showAll) return setShowAll(false);
    setShowAll(true);
    if (!full) void fetchAll();
  }
  function afterSend() {
    if (showAll) void fetchAll(); // الأكشن نفسه بيحدّث الكارت والعدّاد
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/${locale}/community/post/${post.id}`,
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* المتصفح منع النسخ */
    }
  }
  async function remove() {
    const res = await deletePost(post.id);
    if (res.ok && detail) router.push("/community");
  }
  async function report() {
    await reportContent({ type: "post", id: post.id });
    setReported(true);
    setMenu(false);
  }

  const poll = post.poll;
  const optimisticNew = poll && poll.myVote === null && state.vote !== null;
  const total = poll ? poll.total + (optimisticNew ? 1 : 0) : 0;
  const iconBtn =
    "flex items-center gap-[6px] text-[14px] transition-colors hover:text-[#E88D67]";
  const nameEl = <span className="text-[15px] text-[#2B303A]">{label}</span>;
  const showCommentsBox = !detail && (showAll || post.comments.length > 0);
  const hasMore = post.commentCount > post.comments.length;

  return (
    <article
      id={`post-${post.id}`}
      className="scroll-mt-[96px] rounded-[16px] border-[1px] border-[#F5ECE6] bg-white p-[18px] shadow-[0_8px_24px_rgba(43,48,58,0.05)]"
    >
      <header className="flex items-start justify-between gap-[8px]">
        <div className="flex items-center gap-[12px]">
          <Avatar
            name={post.author.name}
            seed={post.author.seed}
            anonymous={post.author.anonymous}
          />
          <div>
            {post.author.href ? (
              <Link href={post.author.href} className="hover:text-[#E88D67]">
                {nameEl}
              </Link>
            ) : (
              nameEl
            )}
            <p className="flex flex-wrap items-center gap-[6px] text-[12px] text-[#6B645C]">
              <TimeAgo iso={post.createdAt} />
              {post.room && (
                <span className="rounded-full bg-[#F5ECE6] px-[8px] py-[1px]">
                  {locale === "ar" ? post.room.ar : post.room.en}
                </span>
              )}
              {post.kind === "poll" && (
                <span className="rounded-full bg-[#8FA6D6]/20 px-[8px] py-[1px]">
                  {t("kindPoll")}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => {
              setMenu((m) => !m);
              setConfirm(false);
            }}
            aria-label={t("more")}
            aria-expanded={menu}
            className="flex h-[32px] w-[32px] items-center justify-center rounded-full text-[#6B645C] hover:bg-[#F5ECE6]"
          >
            <MoreHorizontal size={18} aria-hidden="true" />
          </button>
          {menu && (
            <div className="absolute end-0 top-[36px] z-10 min-w-[160px] rounded-[12px] border-[1px] border-[#F5ECE6] bg-white p-[6px] shadow-[0_12px_32px_rgba(43,48,58,0.12)]">
              {post.mine ? (
                confirm ? (
                  <div className="flex items-center gap-[6px] p-[6px] text-[13px]">
                    <button
                      type="button"
                      onClick={remove}
                      className="rounded-full bg-[#D96B6B] px-[12px] py-[5px] text-white"
                    >
                      {t("confirmDelete")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirm(false)}
                      className="text-[#6B645C]"
                    >
                      {t("cancel")}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirm(true)}
                    className="w-full rounded-[8px] px-[10px] py-[8px] text-start text-[14px] text-[#D96B6B] hover:bg-[#F5ECE6]"
                  >
                    {t("delete")}
                  </button>
                )
              ) : (
                <button
                  type="button"
                  disabled={reported}
                  onClick={() => guard(report)}
                  className="w-full rounded-[8px] px-[10px] py-[8px] text-start text-[14px] text-[#2B303A] hover:bg-[#F5ECE6]"
                >
                  {reported ? t("reported") : t("report")}
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      <p
        dir="auto"
        className="mt-[14px] whitespace-pre-line text-[16px] leading-[1.9] text-[#2B303A]"
      >
        {post.body}
      </p>

      {poll && (
        <div className="mt-[14px] space-y-[8px]">
          {poll.options.map((o) => {
            const mineVote = state.vote === o.id;
            const votes = o.votes + (optimisticNew && mineVote ? 1 : 0);
            const pct = total > 0 ? Math.round((votes / total) * 100) : 0;
            const voted = state.vote !== null;
            return (
              <button
                key={o.id}
                type="button"
                disabled={voted}
                onClick={() => vote(o.id)}
                className="relative flex w-full items-center gap-[10px] overflow-hidden rounded-[12px] border-[1px] border-[#F5ECE6] bg-[#FDF8F5] px-[14px] py-[11px] text-start disabled:cursor-default"
              >
                {voted && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 start-0 bg-[#E88D67]/25 transition-[width] duration-[600ms]"
                    style={{ width: `${pct}%` }}
                  />
                )}
                <span
                  className={`relative flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-[2px] ${mineVote ? "border-[#E88D67] bg-[#E88D67] text-white" : "border-[#6B645C]/40"}`}
                >
                  {mineVote && <Check size={11} aria-hidden="true" />}
                </span>
                <span
                  dir="auto"
                  className="relative flex-1 text-[15px] text-[#2B303A]"
                >
                  {o.label}
                </span>
                {voted && (
                  <span className="relative text-[14px] text-[#2B303A]">
                    {pct}%
                  </span>
                )}
              </button>
            );
          })}
          <p className="text-[13px] text-[#6B645C]">
            {total > 0 ? t("pollVotes", { count: total }) : t("pollHint")}
          </p>
        </div>
      )}

      <div className="mt-[14px] flex items-center justify-between border-t-[1px] border-[#F5ECE6] pt-[10px] text-[#6B645C]">
        <div className="flex items-center gap-[18px]">
          <button
            type="button"
            onClick={like}
            aria-pressed={state.liked}
            aria-label={t("like")}
            className={`${iconBtn} ${state.liked ? "text-[#E88D67]" : ""}`}
          >
            <Heart
              size={18}
              fill={state.liked ? "currentColor" : "none"}
              aria-hidden="true"
            />
            {state.likes > 0 && <span>{state.likes}</span>}
          </button>

          {detail ? (
            <span className="flex items-center gap-[6px] text-[14px]">
              <MessageCircle size={18} aria-hidden="true" />
              {post.commentCount > 0 && <span>{post.commentCount}</span>}
            </span>
          ) : (
            <button
              type="button"
              onClick={focusComment}
              aria-label={t("writeComment")}
              className={iconBtn}
            >
              <MessageCircle size={18} aria-hidden="true" />
              {post.commentCount > 0 && <span>{post.commentCount}</span>}
            </button>
          )}

          <button
            type="button"
            onClick={share}
            aria-label={t("share")}
            className={iconBtn}
          >
            <Share2 size={18} aria-hidden="true" />
            {copied && (
              <span className="text-[12px] text-[#7A9E7E]">{t("copied")}</span>
            )}
          </button>
        </div>
        <button
          type="button"
          onClick={save}
          aria-pressed={state.saved}
          aria-label={state.saved ? t("saved") : t("save")}
          className={`${iconBtn} ${state.saved ? "text-[#2B303A]" : ""}`}
        >
          <Bookmark
            size={18}
            fill={state.saved ? "currentColor" : "none"}
            aria-hidden="true"
          />
        </button>
      </div>

      {hint && (
        <p className="mt-[10px] rounded-[12px] bg-[#F5ECE6] px-[12px] py-[8px] text-[13px] text-[#2B303A]">
          {t("signInToAct")}{" "}
          <a
            href={`/api/auth/signin?callbackUrl=${encodeURIComponent(`/${locale}/community`)}`}
            className="text-[#E88D67] underline underline-offset-4"
          >
            {t("signInButton")}
          </a>
        </p>
      )}

      {showCommentsBox && (
        <div className="mt-[12px] rounded-[12px] bg-[#FDF8F5] p-[12px]">
          {showAll ? (
            loadingAll && !full ? (
              <p className="text-[13px] text-[#6B645C]">{t("loading")}</p>
            ) : (
              <CommentThread
                comments={full ?? []}
                postId={post.id}
                signedIn={signedIn}
                onChanged={() => void fetchAll()}
              />
            )
          ) : (
            <ul className="space-y-[12px]">
              {post.comments.map((c) => (
                <li key={c.id} className="flex gap-[10px]">
                  <Avatar
                    name={c.author.name}
                    seed={c.author.seed}
                    anonymous={c.author.anonymous}
                    size={28}
                  />
                  <div className="min-w-0">
                    <span className="text-[13px] text-[#2B303A]">
                      {authorLabel(c.author, c.mine, {
                        anonMine: t("anonymousMine"),
                        anonMom: t("anonymousMom"),
                        mom: t("mom"),
                      })}
                    </span>
                    <p
                      dir="auto"
                      className="mt-[2px] line-clamp-3 whitespace-pre-line text-[14px] leading-[1.8] text-[#2B303A]/85"
                    >
                      {c.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {(hasMore || showAll) && (
            <button
              type="button"
              onClick={toggleAll}
              aria-expanded={showAll}
              className="mt-[10px] text-[13px] text-[#E88D67] underline-offset-4 hover:underline"
            >
              {showAll
                ? t("hideComments")
                : t("viewAll", { count: post.commentCount })}
            </button>
          )}
        </div>
      )}

      {!detail && (
        <QuickComment
          postId={post.id}
          signedIn={signedIn}
          inputRef={inputRef}
          onNeedSignIn={() => setHint(true)}
          onSent={afterSend}
        />
      )}
    </article>
  );
}
