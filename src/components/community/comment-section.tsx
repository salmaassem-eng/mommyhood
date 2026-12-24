"use client";
import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { EyeOff } from "lucide-react";
import {
  ERROR_KEYS,
  LIMITS,
  type ViewComment,
} from "../../lib/community-types";
import { addComment } from "../../app/actions/community";
import { Avatar } from "./avatar";
import { CommentThread } from "./comment-thread";

export function CommentSection({
  postId,
  comments,
  signedIn,
  name,
  seed,
  avatar,
}: {
  postId: string;
  comments: ViewComment[];
  signedIn: boolean;
  name: string;
  seed: string;
  avatar: string | null;
}) {
  const t = useTranslations("Community");
  const locale = useLocale();
  const [text, setText] = useState("");
  const [anon, setAnon] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit() {
    if (!text.trim()) return;
    setError(null);
    startTransition(async () => {
      try {
        const res = await addComment({ postId, body: text, anonymous: anon });
        if (res.ok) setText("");
        else setError(t(ERROR_KEYS[res.error]));
      } catch {
        setError(t("errGeneric"));
      }
    });
  }

  return (
    <section className="mt-6">
      <h2 className="text-[20px] text-[#2B303A]">
        {t("comments", { count: comments.length })}
      </h2>

      {signedIn ? (
        <div className="mt-3 flex gap-2.5">
          <Avatar name={name} seed={seed} anonymous={anon} size={34} src={avatar} />
          <div className="min-w-0 flex-1">
            <textarea
              dir="auto"
              value={text}
              maxLength={LIMITS.comment}
              onChange={(e) => setText(e.target.value)}
              rows={2}
              placeholder={t("commentPlaceholder")}
              className="w-full resize-none rounded-xl border border-[#F5ECE6] bg-white px-3 py-2.5 text-[15px] leading-[1.8] outline-none focus:border-[#E88D67]"
            />
            <div className="mt-2 flex items-center justify-between">
              <button
                type="button"
                aria-pressed={anon}
                onClick={() => setAnon((a) => !a)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.25 text-[13px] ${anon ? "bg-[#2B303A] text-white" : "bg-[#F5ECE6] text-[#6B645C]"}`}
              >
                <EyeOff size={13} aria-hidden="true" />
                {t("anonymous")}
              </button>
              <button
                type="button"
                disabled={!text.trim() || pending}
                onClick={submit}
                className="rounded-full bg-[#E88D67] px-5.5 py-1.75 text-[14px] text-white disabled:opacity-50"
              >
                {pending ? t("sending") : t("send")}
              </button>
            </div>
            {error && (
              <p className="mt-1.5 text-[13px] text-[#D96B6B]">{error}</p>
            )}
          </div>
        </div>
      ) : (
        <p className="mt-3 rounded-xl bg-[#F5ECE6] px-3.5 py-2.5 text-[14px] text-[#2B303A]">
          {t("signInToAct")}{" "}
          <a
            href={`/api/auth/signin?callbackUrl=${encodeURIComponent(`/${locale}/community/post/${postId}`)}`}
            className="text-[#E88D67] underline underline-offset-4"
          >
            {t("signInButton")}
          </a>
        </p>
      )}

      {comments.length === 0 ? (
        <p className="mt-5 text-[14px] text-[#6B645C]">{t("noComments")}</p>
      ) : (
        <div className="mt-5">
          <CommentThread
            comments={comments}
            postId={postId}
            signedIn={signedIn}
          />
        </div>
      )}
    </section>
  );
}
