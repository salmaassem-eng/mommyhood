import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "../../i18n/navigation";
import { signOut } from "../../auth";
import {
  getFeed, getMyAvatar, getUserCard, getUserComments, getUserPosts,
} from "../../db/community-queries";
import { Avatar } from "./avatar";
import { AvatarEditor } from "./avatar-editor";
import { NicknameEditor } from "./nickname-editor";
import { PostCard } from "./post-card";
import { TimeAgo } from "./time-ago";

export async function ProfileView({
  userId, viewerId, tab,
}: { userId: string; viewerId: string | null; tab: string | undefined }) {
  const t = await getTranslations("Profile");
  const user = await getUserCard(userId);
  if (!user) notFound();

  const owner = viewerId === userId;
  const active = owner && (tab === "comments" || tab === "saved") ? tab : "posts";
  const name = user.name ?? t("fallbackName");

  const [mine, posts, commentItems] = await Promise.all([
    owner ? getMyAvatar(userId) : Promise.resolve(null),
    active === "comments"
      ? Promise.resolve([])
      : active === "saved"
        ? getFeed({ viewerId, tab: "saved" })
        : getUserPosts(userId, viewerId, owner),
    active === "comments" ? getUserComments(userId, true) : Promise.resolve([]),
  ]);

  const tabs = [
    { key: "posts", label: t("tabPosts") },
    { key: "comments", label: t("tabComments") },
    { key: "saved", label: t("tabSaved") },
  ];

  return (
    <>
      <section className="rounded-[20px] bg-[#F5ECE6] p-[22px]">
        <div className="flex items-center gap-[16px]">
          {owner && mine ? (
            <AvatarEditor
              name={user.name}
              seed={userId}
              mode={mine.mode}
              googleSrc={mine.googleSrc}
              customSrc={mine.customSrc}
            />
          ) : (
            <Avatar name={user.name} seed={userId} size={68} src={user.avatar} />
          )}
          {owner ? (
            <NicknameEditor
              key={name}
              initial={user.nickname ?? ""}
              displayName={name}
              placeholder={name}
            />
          ) : (
            <h1 className="text-[28px] leading-[1.3] text-[#2B303A]">{name}</h1>
          )}
        </div>

        {owner && (
          <form
            action={async () => {
              "use server";
              await signOut();
            }}
            className="mt-[20px]"
          >
            <button className="text-[14px] text-[#6B645C] underline-offset-4 hover:text-[#D96B6B] hover:underline">
              {t("signOut")}
            </button>
          </form>
        )}
      </section>

      {owner ? (
        <div className="mt-[20px] flex flex-wrap gap-[8px]">
          {tabs.map(({ key, label }) => (
            <Link
              key={key}
              href={key === "posts" ? "/profile" : `/profile?tab=${key}`}
              aria-current={active === key ? "page" : undefined}
              className={`rounded-full border-[1px] px-[16px] py-[7px] text-[14px] ${
                active === key ? "border-[#2B303A] bg-[#2B303A] text-white" : "border-[#E88D67]/40 text-[#2B303A] hover:bg-white"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
      ) : (
        <h2 className="mt-[24px] text-[20px] text-[#2B303A]">{t("theirPosts", { name })}</h2>
      )}

      <div className="mt-[16px] space-y-[14px]">
        {active === "comments" ? (
          commentItems.length === 0 ? (
            <p className="rounded-[16px] bg-[#F5ECE6] p-[24px] text-center text-[15px] text-[#6B645C]">{t("emptyComments")}</p>
          ) : (
            commentItems.map((c) => (
              <Link
                key={c.id}
                href={`/community/post/${c.postId}`}
                className="block rounded-[16px] border-[1px] border-[#F5ECE6] bg-white p-[16px] transition-transform hover:-translate-y-[2px]"
              >
                <p className="text-[12px] text-[#6B645C]">{t("commentedOn")} {c.postSnippet}</p>
                <p dir="auto" className="mt-[6px] whitespace-pre-line text-[15px] leading-[1.9] text-[#2B303A]">{c.body}</p>
                <p className="mt-[6px] flex items-center gap-[8px] text-[12px] text-[#6B645C]">
                  <TimeAgo iso={c.createdAt} />
                  {c.anonymous && <span className="rounded-full bg-[#2B303A] px-[8px] py-[1px] text-white">{t("anonymousBadge")}</span>}
                </p>
              </Link>
            ))
          )
        ) : posts.length === 0 ? (
          <p className="rounded-[16px] bg-[#F5ECE6] p-[24px] text-center text-[15px] text-[#6B645C]">
            {active === "saved" ? t("emptySaved") : owner ? t("emptyPosts") : t("emptyTheirPosts")}
          </p>
        ) : (
          posts.map((p) => <PostCard key={p.id} post={p} signedIn={!!viewerId} />)
        )}
      </div>
    </>
  );
}