import { connection } from "next/server";
import { getLocale, getTranslations } from "next-intl/server";
import { auth } from "../../auth";
import { Link } from "../../i18n/navigation";
import type { Locale } from "../../i18n/routing";
import { displayName, getFeed, getMyRoom, type FeedTab } from "../../db/community-queries";
import { getProfile } from "../../db/sleep-queries";
import { pick } from "../../lib/localize";
import { Composer } from "./composer";
import { PostCard } from "./post-card";
import { SignInCard } from "./signin-card";

const TABS: FeedTab[] = ["all", "room", "question", "poll", "saved"];

export async function CommunityBody({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await connection();
  const t = await getTranslations("Community");
  const locale = (await getLocale()) as Locale;
  const sp = await searchParams;
  const session = await auth();
  const viewerId = session?.user?.id ?? null;

  const [myRoom, profile] = viewerId
    ? await Promise.all([getMyRoom(viewerId), getProfile(viewerId)])
    : [null, null];

  const tab: FeedTab =
    TABS.find((x) => x === sp.tab && (x !== "room" || !!myRoom) && (x !== "saved" || !!viewerId)) ?? "all";
  const posts = await getFeed({ viewerId, tab, roomSlug: myRoom?.slug });

  const tabs = TABS.filter((x) => (x !== "room" || myRoom) && (x !== "saved" || viewerId)).map((x) => ({
    key: x,
    label:
      x === "all" ? t("tabAll")
      : x === "room" ? `${t("tabRoom")}: ${pick(locale, myRoom!.nameAr, myRoom!.nameEn)}`
      : x === "question" ? t("tabQuestions")
      : x === "poll" ? t("tabPolls")
      : t("tabSaved"),
  }));

  const name = displayName(profile?.nickname ?? null, session?.user?.name ?? null) ?? "";

  return (
    <>
      <div className="mt-6">
        {viewerId ? (
          <Composer name={name} seed={viewerId} />
        ) : (
          <SignInCard text={t("signInToShare")} button={t("signInButton")} />
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {tabs.map(({ key, label }) => (
          <Link
            key={key}
            href={key === "all" ? "/community" : `/community?tab=${key}`}
            aria-current={tab === key ? "page" : undefined}
            className={`rounded-full border px-4 py-1.75 text-[14px] transition-colors ${
              tab === key ? "border-[#2B303A] bg-[#2B303A] text-white" : "border-[#E88D67]/40 text-[#2B303A] hover:bg-[#F5ECE6]"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      <div className="mt-4 space-y-3.5">
        {posts.length === 0 ? (
          <p className="rounded-2xl bg-[#F5ECE6] p-7 text-center text-[15px] text-[#6B645C]">
            {tab === "saved" ? t("emptySaved") : tab === "all" ? t("emptyAll") : t("emptyTab")}
          </p>
        ) : (
          posts.map((p) => <PostCard key={p.id} post={p} signedIn={!!viewerId} />)
        )}
      </div>
    </>
  );
}