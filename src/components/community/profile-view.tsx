import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "../../i18n/navigation";
import { signOut } from "../../auth";
import {
    getFeed, getProfileStats, getUserCard, getUserComments, getUserPosts,
} from "../../db/community-queries";
import { Avatar } from "./avatar";
import { NicknameForm } from "./nickname-form";
import { PostCard } from "./post-card";
import { TimeAgo } from "./time-ago";

export async function ProfileView({
    userId, viewerId, tab,
}: { userId: string; viewerId: string | null; tab: string | undefined }) {
    const t = await getTranslations("Profile");
    const user = await getUserCard(userId);
    if (!user) notFound();

    const owner = viewerId === userId;
    const active = tab === "comments" || (tab === "saved" && owner) ? tab : "posts";
    const base = owner ? "/profile" : `/community/u/${userId}`;

    const [stats, posts, commentItems] = await Promise.all([
        getProfileStats(userId, owner),
        active === "posts" ? getUserPosts(userId, viewerId, owner)
            : active === "saved" ? getFeed({ viewerId, tab: "saved" })
                : Promise.resolve([]),
        active === "comments" ? getUserComments(userId, owner) : Promise.resolve([]),
    ]);

    const tabs = [
        { key: "posts", label: t("tabPosts") },
        { key: "comments", label: t("tabComments") },
        ...(owner ? [{ key: "saved", label: t("tabSaved") }] : []),
    ];

    return (
        <>
            <section className="rounded-[20px] bg-[#F5ECE6] p-5.5">
                <div className="flex items-center gap-4">
                    <Avatar name={user.name} seed={userId} size={68} />
                    <div>
                        <h1 className="text-[28px] leading-[1.3] text-[#2B303A]">{user.name ?? t("fallbackName")}</h1>
                        <p className="text-[13px] text-[#6B645C]">{t("member")}</p>
                    </div>
                </div>
                <dl className="mt-4.5 grid grid-cols-3 gap-2.5 text-center">
                    {[
                        [t("statPosts"), stats.posts],
                        [t("statComments"), stats.comments],
                        [t("statHelpful"), stats.helpful],
                    ].map(([label, value]) => (
                        <div key={label as string} className="rounded-xl bg-white p-3">
                            <dd className="text-[22px] text-[#2B303A]">{value}</dd>
                            <dt className="text-[12px] text-[#6B645C]">{label}</dt>
                        </div>
                    ))}
                </dl>
                {owner && (
                    <div className="mt-4.5">
                        <NicknameForm initial={user.nickname ?? ""} placeholder={user.name ?? ""} />
                        <form action={async () => { "use server"; await signOut(); }} className="mt-4">
                            <button className="text-[14px] text-[#6B645C] underline-offset-4 hover:text-[#D96B6B] hover:underline">
                                {t("signOut")}
                            </button>
                        </form>
                    </div>
                )}
            </section>

            <div className="mt-5 flex flex-wrap gap-2">
                {tabs.map(({ key, label }) => (
                    <Link
                        key={key}
                        href={key === "posts" ? base : `${base}?tab=${key}`}
                        aria-current={active === key ? "page" : undefined}
                        className={`rounded-full border px-4 py-1.75 text-[14px] ${active === key ? "border-[#2B303A] bg-[#2B303A] text-white" : "border-[#E88D67]/40 text-[#2B303A] hover:bg-[#FFFFFF]"
                            }`}
                    >
                        {label}
                    </Link>
                ))}
            </div>

            <div className="mt-4 space-y-3.5">
                {active === "comments" ? (
                    commentItems.length === 0 ? (
                        <p className="rounded-2xl bg-[#F5ECE6] p-6 text-center text-[15px] text-[#6B645C]">{t("emptyComments")}</p>
                    ) : (
                        commentItems.map((c) => (
                            <Link
                                key={c.id}
                                href={`/community/post/${c.postId}`}
                                className="block rounded-2xl border border-[#F5ECE6] bg-white p-4 transition-transform hover:-translate-y-0.5"
                            >
                                <p className="text-[12px] text-[#6B645C]">{t("commentedOn")} {c.postSnippet}</p>
                                <p dir="auto" className="mt-1.5 whitespace-pre-line text-[15px] leading-[1.9] text-[#2B303A]">{c.body}</p>
                                <p className="mt-1.5 flex items-center gap-2 text-[12px] text-[#6B645C]">
                                    <TimeAgo iso={c.createdAt} />
                                    {c.anonymous && <span className="rounded-full bg-[#2B303A] px-2 py-0.25 text-white">{t("anonymousBadge")}</span>}
                                </p>
                            </Link>
                        ))
                    )
                ) : posts.length === 0 ? (
                    <p className="rounded-2xl bg-[#F5ECE6] p-6 text-center text-[15px] text-[#6B645C]">
                        {active === "saved" ? t("emptySaved") : t("emptyPosts")}
                    </p>
                ) : (
                    posts.map((p) => <PostCard key={p.id} post={p} signedIn={!!viewerId} />)
                )}
            </div>
        </>
    );
}