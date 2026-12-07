"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Bookmark, Heart, MessageCircle, Share2 } from "lucide-react";

export type FeedPost = {
  id: string;
  kind: "question" | "poll";
  text: string;
  comments: { id: string; text: string }[];
  options?: { id: string; text: string }[];
};

export function PostCard({
  post, liked, saved, vote, onLike, onSave, onVote,
}: {
  post: FeedPost;
  liked: boolean;
  saved: boolean;
  vote?: string;
  onLike: () => void;
  onSave: () => void;
  onVote: (optionId: string) => void;
}) {
  const t = useTranslations("Community");
  const [showComments, setShowComments] = useState(true);
  const [copied, setCopied] = useState(false);

  async function share() {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}${window.location.pathname}#post-${post.id}`,
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* المتصفح منع النسخ، مفيش حاجة نعملها */
    }
  }

  const iconBtn = "flex items-center gap-[6px] text-[14px] transition-colors hover:text-[#E88D67]";

  return (
    <article
      id={`post-${post.id}`}
      className="scroll-mt-[96px] rounded-[24px] border-[1px] border-[#F5ECE6] bg-white p-[20px] shadow-[0_8px_24px_rgba(43,48,58,0.05)]"
    >
      <header className="flex items-center gap-[12px]">
        <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full bg-[#E88D67] text-white">
          <Heart size={18} fill="currentColor" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[15px] font-semibold text-[#2B303A]">{t("team")}</p>
          <p className="text-[13px] text-[#6B645C]">
            {post.kind === "poll" ? t("rolePoll") : t("roleQuestion")}
          </p>
        </div>
      </header>

      <p className="mt-[14px] text-[16px] leading-[1.9] text-[#2B303A]">{post.text}</p>

      {post.kind === "poll" && post.options && (
        <div className="mt-[14px] space-y-[10px]">
          {post.options.map((o) => {
            const selected = vote === o.id;
            return (
              <button
                key={o.id}
                type="button"
                disabled={!!vote}
                onClick={() => onVote(o.id)}
                className="relative flex w-full items-center gap-[12px] overflow-hidden rounded-[14px] border-[1px] border-[#F5ECE6] bg-[#FDF8F5] px-[14px] py-[12px] text-start disabled:cursor-default"
              >
                {vote && (
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-y-0 start-0 bg-[#E88D67]/25"
                    initial={{ width: 0 }}
                    animate={{ width: selected ? "100%" : "0%" }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  />
                )}
                <span
                  className={`relative flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-[2px] ${
                    selected ? "border-[#E88D67]" : "border-[#6B645C]/40"
                  }`}
                >
                  {selected && <span className="h-[8px] w-[8px] rounded-full bg-[#E88D67]" />}
                </span>
                <span className="relative flex-1 text-[15px] text-[#2B303A]">{o.text}</span>
                {vote && (
                  <span className="relative text-[14px] font-semibold text-[#2B303A]">
                    {selected ? 100 : 0}%
                  </span>
                )}
              </button>
            );
          })}
          <p className="text-[13px] text-[#6B645C]">
            {vote ? t("pollVotes", { count: 1 }) : t("pollNoVotes")}
          </p>
        </div>
      )}

      <div className="mt-[16px] flex items-center justify-between border-t-[1px] border-[#F5ECE6] pt-[12px] text-[#6B645C]">
        <div className="flex items-center gap-[20px]">
          <button
            type="button"
            onClick={onLike}
            aria-pressed={liked}
            aria-label={t("like")}
            className={`${iconBtn} ${liked ? "text-[#E88D67]" : ""}`}
          >
            <Heart size={18} fill={liked ? "currentColor" : "none"} aria-hidden="true" />
            {liked && <span>1</span>}
          </button>

          <button
            type="button"
            onClick={() => setShowComments((s) => !s)}
            aria-expanded={showComments}
            className={iconBtn}
          >
            <MessageCircle size={18} aria-hidden="true" />
            {post.comments.length > 0 && <span>{post.comments.length}</span>}
          </button>

          <button type="button" onClick={share} aria-label={t("share")} className={iconBtn}>
            <Share2 size={18} aria-hidden="true" />
            {copied && <span className="text-[12px] text-[#7A9E7E]">{t("copied")}</span>}
          </button>
        </div>

        <button
          type="button"
          onClick={onSave}
          aria-pressed={saved}
          aria-label={saved ? t("saved") : t("save")}
          className={`${iconBtn} ${saved ? "text-[#2B303A]" : ""}`}
        >
          <Bookmark size={18} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
        </button>
      </div>

      {showComments && post.comments.length > 0 && (
        <ul className="mt-[14px] space-y-[14px] rounded-[16px] bg-[#FDF8F5] p-[14px]">
          {post.comments.map((c) => (
            <li key={c.id} className="flex gap-[10px]">
              <span className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-[#E88D67] text-white">
                <Heart size={14} fill="currentColor" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="text-[13px] font-semibold text-[#2B303A]">{t("team")}</span>
                <p className="mt-[2px] text-[14px] leading-[1.9] text-[#2B303A]/85">{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}