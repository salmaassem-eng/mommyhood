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
import {getMyAvatar} from "../../db/community-queries";
import { SignInCard } from "./signin-card";


const TABS: FeedTab[] = ["all", "room", "question", "poll", "saved"];

export async function CommunityBody({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await connection();
  const t = await getTranslations("Community");
  const locale = (await getLocale()) as Locale;
  const sp = await searchParams;
  const session = await auth();
  const viewerId = session?.user?.id ?? null;

  const wanted: FeedTab = TABS.find((x) => x === sp.tab) ?? "all";
  const roomP = viewerId ? getMyRoom(viewerId) : Promise.resolve(null);
  const profileP = viewerId ? getProfile(viewerId) : Promise.resolve(null);
  const avatarP = viewerId ? getMyAvatar(viewerId) : Promise.resolve(null);
  
  // الفيد بيبدأ فورًا بالتوازي مع الغرفة والبروفايل (إلا تاب "سن طفلي" لأنه محتاج الغرفة)
  const safeTab: FeedTab = wanted === "saved" && !viewerId ? "all" : wanted;
  const feedP = safeTab === "room" ? null : getFeed({ viewerId, tab: safeTab });

  const [myRoom, profile, me] = await Promise.all([roomP, profileP, avatarP]);
  const tab: FeedTab = safeTab === "room" && !myRoom ? "all" : safeTab;
  const posts = feedP ? await feedP : await getFeed({ viewerId, tab, roomSlug: myRoom?.slug });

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
      <div className="mt-[24px]">
        {viewerId ? (
          <Composer name={name} seed={viewerId} avatar={me?.src?? null} />
        ) : (
          <SignInCard text={t("signInToShare")} button={t("signInButton")} />
        )}
      </div>

      <div className="mt-[20px] flex flex-wrap gap-[8px]">
        {tabs.map(({ key, label }) => (
          <Link
            key={key}
            href={key === "all" ? "/community" : `/community?tab=${key}`}
            aria-current={tab === key ? "page" : undefined}
            className={`rounded-full border-[1px] px-[16px] py-[7px] text-[14px] transition-colors ${
              tab === key ? "border-[#2B303A] bg-[#2B303A] text-white" : "border-[#E88D67]/40 text-[#2B303A] hover:bg-[#F5ECE6]"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      <div className="mt-[16px] space-y-[14px]">
        {posts.length === 0 ? (
          <p className="rounded-[16px] bg-[#F5ECE6] p-[28px] text-center text-[15px] text-[#6B645C]">
            {tab === "saved" ? t("emptySaved") : tab === "all" ? t("emptyAll") : t("emptyTab")}
          </p>
        ) : (
          posts.map((p) => <PostCard key={p.id} post={p} signedIn={!!viewerId} />)
        )}
      </div>
    </>
  );
}