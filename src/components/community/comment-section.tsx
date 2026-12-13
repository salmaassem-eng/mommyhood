"use client";
import { useOptimistic, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { EyeOff, ThumbsUp, Trash2 } from "lucide-react";
import { Link } from "../../i18n/navigation";
import { authorLabel, LIMITS, type ViewComment } from "../../lib/community-types";
import { addComment, deleteComment, toggleTip } from "../../app/actions/community";
import { Avatar } from "./avatar";
import { TimeAgo } from "./time-ago";

export function CommentItem({ c, signedIn }: { c: ViewComment; signedIn: boolean }) {
    const t = useTranslations("Community");
    const [tip, setTip] = useOptimistic(
        { on: c.tipped, n: c.tips },
        (cur, next: boolean) => ({ on: next, n: cur.n + (next ? 1 : -1) }),
    );
    const [, start] = useTransition();
    const label = authorLabel(c.author, c.mine, { anonMine: t("anonymousMine"), anonMom: t("anonymousMom"), mom: t("mom") });

    const toggle = () => {
        if (!signedIn || c.mine) return;
        start(async () => { setTip(!tip.on); await toggleTip(c.id); });
    };

    return (
        <li className="flex gap-[10px]">
            <Avatar name={c.author.name} seed={c.author.seed} anonymous={c.author.anonymous} size={34} />
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-[8px]">
                    {c.author.href ? (
                        <Link href={c.author.href} className="text-[14px] text-[#2B303A] hover:text-[#E88D67]">{label}</Link>
                    ) : (
                        <span className="text-[14px] text-[#2B303A]">{label}</span>
                    )}
                    <span className="text-[12px] text-[#6B645C]"><TimeAgo iso={c.createdAt} /></span>
                </div>
                <p dir="auto" className="mt-[2px] whitespace-pre-line text-[15px] leading-[1.9] text-[#2B303A]/90">{c.body}</p>
                <div className="mt-[4px] flex items-center gap-[14px] text-[13px] text-[#6B645C]">
                    <button
                        type="button"
                        onClick={toggle}
                        disabled={c.mine}
                        aria-pressed={tip.on}
                        className={`flex items-center gap-[6px] rounded-full px-[10px] py-[3px] transition-colors ${tip.on ? "bg-[#7A9E7E]/20 text-[#5E8463]" : "hover:bg-[#F5ECE6]"}`}
                    >
                        <ThumbsUp size={14} aria-hidden="true" />
                        {t("tip")}
                        {tip.n > 0 && <span>{tip.n}</span>}
                    </button>
                    {c.mine && (
                        <button type="button" onClick={() => deleteComment(c.id)} aria-label={t("deleteComment")} className="hover:text-[#D96B6B]">
                            <Trash2 size={14} aria-hidden="true" />
                        </button>
                    )}
                </div>
            </div>
        </li>
    );
}

export function CommentSection({
    postId, comments, signedIn, name, seed,
}: { postId: string; comments: ViewComment[]; signedIn: boolean; name: string; seed: string }) {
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
                else setError({ auth: t("errAuth"), invalid: t("errInvalid"), rate: t("errRate"), links: t("errLinks"), setup: t("errSetup") }[res.error]);
            } catch {
                setError(t("errGeneric"));
            }
        });
    }

    return (
        <section className="mt-[24px]">
            <h2 className="text-[20px] text-[#2B303A]">{t("comments", { count: comments.length })}</h2>

            {signedIn ? (
                <div className="mt-[12px] flex gap-[10px]">
                    <Avatar name={name} seed={seed} anonymous={anon} size={34} />
                    <div className="min-w-0 flex-1">
                        <textarea
                            dir="auto"
                            value={text}
                            maxLength={LIMITS.comment}
                            onChange={(e) => setText(e.target.value)}
                            rows={2}
                            placeholder={t("commentPlaceholder")}
                            className="w-full resize-none rounded-[12px] border-[1px] border-[#F5ECE6] bg-white px-[12px] py-[10px] text-[15px] leading-[1.8] outline-none focus:border-[#E88D67]"
                        />
                        <div className="mt-[8px] flex items-center justify-between">
                            <button
                                type="button"
                                aria-pressed={anon}
                                onClick={() => setAnon((a) => !a)}
                                className={`flex items-center gap-[6px] rounded-full px-[12px] py-[5px] text-[13px] ${anon ? "bg-[#2B303A] text-white" : "bg-[#F5ECE6] text-[#6B645C]"}`}
                            >
                                <EyeOff size={13} aria-hidden="true" />
                                {t("anonymous")}
                            </button>
                            <button
                                type="button"
                                disabled={!text.trim() || pending}
                                onClick={submit}
                                className="rounded-full bg-[#E88D67] px-[22px] py-[7px] text-[14px] text-white disabled:opacity-50"
                            >
                                {pending ? t("sending") : t("send")}
                            </button>
                        </div>
                        {error && <p className="mt-[6px] text-[13px] text-[#D96B6B]">{error}</p>}
                    </div>
                </div>
            ) : (
                <p className="mt-[12px] rounded-[12px] bg-[#F5ECE6] px-[14px] py-[10px] text-[14px] text-[#2B303A]">
                    {t("signInToAct")}{" "}
                    <a href={`/api/auth/signin?callbackUrl=${encodeURIComponent(`/${locale}/community/post/${postId}`)}`} className="text-[#E88D67] underline underline-offset-4">
                        {t("signInButton")}
                    </a>
                </p>
            )}

            {comments.length === 0 ? (
                <p className="mt-[20px] text-[14px] text-[#6B645C]">{t("noComments")}</p>
            ) : (
                <ul className="mt-[20px] space-y-[18px]">
                    {comments.map((c) => <CommentItem key={c.id} c={c} signedIn={signedIn} />)}
                </ul>
            )}
        </section>
    );
}