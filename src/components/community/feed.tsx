"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { PostCard, type FeedPost } from "./post-card";

type Tab = "all" | "question" | "poll" | "saved";
const TABS = [
  ["all", "tabAll"],
  ["question", "tabQuestions"],
  ["poll", "tabPolls"],
  ["saved", "tabSaved"],
] as const;

function toggle(set: Set<string>, id: string) {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

export function Feed({ posts }: { posts: FeedPost[] }) {
  const t = useTranslations("Community");
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<Tab>("all");
  // الحالة هنا محلية في المتصفح بس لحد ما نربط الداتابيز
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [votes, setVotes] = useState<Record<string, string>>({});

  const visible = posts.filter((p) =>
    tab === "all" ? true : tab === "saved" ? saved.has(p.id) : p.kind === tab,
  );

  return (
    <div>
      <div className="flex flex-wrap gap-[8px]">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
            className={`rounded-full border-[1px] px-[18px] py-[8px] text-[14px] font-medium transition-colors ${
              tab === key
                ? "border-[#2B303A] bg-[#2B303A] text-white"
                : "border-[#E88D67]/40 text-[#2B303A] hover:bg-[#F5ECE6]"
            }`}
          >
            {t(label)}
          </button>
        ))}
      </div>

      <div className="mt-[16px] space-y-[16px]">
        {visible.length === 0 && (
          <p className="rounded-[24px] bg-[#F5ECE6] p-[28px] text-center text-[15px] text-[#6B645C]">
            {tab === "saved" ? t("emptySaved") : t("emptyTab")}
          </p>
        )}
        {visible.map((post, i) => (
          <motion.div
            key={`${tab}-${post.id}`}
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 140, damping: 18, delay: i * 0.06 }}
          >
            <PostCard
              post={post}
              liked={liked.has(post.id)}
              saved={saved.has(post.id)}
              vote={votes[post.id]}
              onLike={() => setLiked((s) => toggle(s, post.id))}
              onSave={() => setSaved((s) => toggle(s, post.id))}
              onVote={(optionId) => setVotes((v) => ({ ...v, [post.id]: optionId }))}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}