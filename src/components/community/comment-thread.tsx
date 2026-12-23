"use client";
import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CornerDownLeft, ThumbsUp, Trash2 } from "lucide-react";
import { Link, usePathname } from "../../i18n/navigation";
import {
  authorLabel,
  ERROR_KEYS,
  LIMITS,
  type ViewComment,
} from "../../lib/community-types";
import {
  addComment,
  deleteComment,
  toggleTip,
} from "../../app/actions/community";
import { Avatar } from "./avatar";
import { TimeAgo } from "./time-ago";
import { ReportMenu } from "./report-menu";

type Target = { parentId: string; mention: string };
type Node = ViewComment & { replies: ViewComment[] };

function buildTree(list: ViewComment[]): Node[] {
  const top: Node[] = [];
  const byId = new Map<string, Node>();
  for (const c of list) {
    if (!c.parentId) {
      const n: Node = { ...c, replies: [] };
      byId.set(c.id, n);
      top.push(n);
    }
  }
  for (const c of list) if (c.parentId) byId.get(c.parentId)?.replies.push(c);
  return top;
}

function ReplyBox({
  postId,
  target,
  onDone,
  onChanged,
}: {
  postId: string;
  target: Target;
  onDone: () => void;
  onChanged?: () => void;
}) {
  const t = useTranslations("Community");
  const [text, setText] = useState(target.mention ? `@${target.mention} ` : "");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function send() {
    if (!text.trim() || text.trim() === `@${target.mention}`) return;
    setError(null);
    start(async () => {
      try {
        const res = await addComment({
          postId,
          body: text,
          parentId: target.parentId,
        });
        if (res.ok) {
          onDone();
          onChanged?.();
        } else {
          setError(t(ERROR_KEYS[res.error]));
        }
      } catch {
        setError(t("errGeneric"));
      }
    });
  }

  return (
    <div>
      <textarea
        autoFocus
        dir="auto"
        value={text}
        maxLength={LIMITS.comment}
        onChange={(e) => setText(e.target.value)}
        rows={2}
        placeholder={t("replyPlaceholder")}
        className="w-full resize-none rounded-[12px] border-[1px] border-[#F5ECE6] bg-white px-[12px] py-[9px] text-[14px] leading-[1.8] outline-none focus:border-[#E88D67]"
      />
      <div className="mt-[6px] flex items-center gap-[10px]">
        <button
          type="button"
          disabled={!text.trim() || pending}
          onClick={send}
          className="rounded-full bg-[#E88D67] px-[18px] py-[6px] text-[13px] text-white disabled:opacity-50"
        >
          {pending ? t("sending") : t("send")}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="text-[13px] text-[#6B645C]"
        >
          {t("cancel")}
        </button>
        {error && <span className="text-[13px] text-[#D96B6B]">{error}</span>}
      </div>
    </div>
  );
}

function CommentRow({
  c,
  signedIn,
  small = false,
  onReply,
  onChanged,
}: {
  c: ViewComment;
  signedIn: boolean;
  small?: boolean;
  onReply: () => void;
  onChanged?: () => void;
}) {
  const t = useTranslations("Community");
  const locale = useLocale();
  const pathname = usePathname();
  const [tip, setTip] = useState({ on: c.tipped, n: c.tips });
  const label = authorLabel(c.author, c.mine, {
    anonMine: t("anonymousMine"),
    anonMom: t("anonymousMom"),
    mom: t("mom"),
  });
  const signInHref = `/api/auth/signin?callbackUrl=${encodeURIComponent(`/${locale}${pathname === "/" ? "" : pathname}`)}`;
  const btn =
    "flex items-center gap-[5px] rounded-full px-[8px] py-[3px] transition-colors hover:bg-[#F5ECE6]";

  function toggle() {
    if (!signedIn || c.mine) return;
    const prev = tip;
    setTip({ on: !tip.on, n: tip.n + (tip.on ? -1 : 1) });
    toggleTip(c.id)
      .then((r) => {
        if (!r.ok) setTip(prev);
      })
      .catch(() => setTip(prev));
  }

  async function remove() {
    await deleteComment(c.id);
    onChanged?.();
  }

  return (
    <div className="flex gap-[10px]">
      <Avatar
        name={c.author.name}
        seed={c.author.seed}
        anonymous={c.author.anonymous}
        size={small ? 28 : 34}
        src={c.author.avatar}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-[8px]">
          {c.author.href ? (
            <Link
              href={c.author.href}
              className="text-[14px] text-[#2B303A] hover:text-[#E88D67]"
            >
              {label}
            </Link>
          ) : (
            <span className="text-[14px] text-[#2B303A]">{label}</span>
          )}
          <span className="text-[12px] text-[#6B645C]">
            <TimeAgo iso={c.createdAt} />
          </span>
        </div>
        <p
          dir="auto"
          className="mt-[2px] whitespace-pre-line text-[15px] leading-[1.9] text-[#2B303A]/90"
        >
          {c.body}
        </p>
        <div className="mt-[2px] flex flex-wrap items-center gap-[4px] text-[13px] text-[#6B645C]">
          <button
            type="button"
            onClick={toggle}
            disabled={c.mine}
            aria-pressed={tip.on}
            className={`${btn} ${tip.on ? "bg-[#7A9E7E]/20 text-[#5E8463]" : ""}`}
          >
            <ThumbsUp size={14} aria-hidden="true" />
            {t("tip")}
            {tip.n > 0 && <span>{tip.n}</span>}
          </button>
          {signedIn ? (
            <button type="button" onClick={onReply} className={btn}>
              <CornerDownLeft size={14} aria-hidden="true" />
              {t("reply")}
            </button>
          ) : (
            <a href={signInHref} className={btn}>
              <CornerDownLeft size={14} aria-hidden="true" />
              {t("reply")}
            </a>
          )}
          {!c.mine && (
            <ReportMenu type="comment" id={c.id} signedIn={signedIn} inline />
          )}
          {c.mine && (
            <button
              type="button"
              onClick={remove}
              aria-label={t("deleteComment")}
              className={`${btn} hover:text-[#D96B6B]`}
            >
              <Trash2 size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function CommentThread({
  comments,
  postId,
  signedIn,
  onChanged,
}: {
  comments: ViewComment[];
  postId: string;
  signedIn: boolean;
  onChanged?: () => void;
}) {
  const [target, setTarget] = useState<Target | null>(null);
  const tree = buildTree(comments);

  return (
    <ul className="space-y-[18px]">
      {tree.map((n) => (
        <li key={n.id}>
          <CommentRow
            c={n}
            signedIn={signedIn}
            onChanged={onChanged}
            onReply={() => setTarget({ parentId: n.id, mention: "" })}
          />
          {(n.replies.length > 0 || target?.parentId === n.id) && (
            <div className="ms-[44px] mt-[12px] space-y-[14px] border-s-[2px] border-[#F5ECE6] ps-[14px]">
              {n.replies.map((r) => (
                <CommentRow
                  key={r.id}
                  c={r}
                  small
                  signedIn={signedIn}
                  onChanged={onChanged}
                  onReply={() =>
                    setTarget({
                      parentId: n.id,
                      mention: r.author.anonymous ? "" : (r.author.name ?? ""),
                    })
                  }
                />
              ))}
              {target?.parentId === n.id && (
                <ReplyBox
                  key={`${target.parentId}|${target.mention}`}
                  postId={postId}
                  target={target}
                  onDone={() => setTarget(null)}
                  onChanged={onChanged}
                />
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
