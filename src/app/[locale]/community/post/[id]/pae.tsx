import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { auth } from "../../../../../auth";
import { routing } from "../../../../../i18n/routing";
import { Link } from "../../../../../i18n/navigation";
import { displayName, getComments, getPost } from "../../../../../db/community-queries";
import { getProfile } from "../../../../../db/sleep-queries";
import { PostCard } from "../../../../../components/community/post-card";
import { CommentSection } from "../../../../../components/community/comment-section";

async function PostDetail({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Community");
  const session = await auth();
  const viewerId = session?.user?.id ?? null;
  const [post, comments, profile] = await Promise.all([
    getPost(id, viewerId),
    getComments(id, viewerId),
    viewerId ? getProfile(viewerId) : null,
  ]);
  if (!post) notFound();
  const name = displayName(profile?.nickname ?? null, session?.user?.name ?? null) ?? "";

  return (
    <main className="mx-auto max-w-[720px] px-[20px] py-[32px] md:py-[48px]">
      <Link href="/community" className="inline-flex items-center gap-[6px] text-[14px] text-[#6B645C] hover:text-[#E88D67]">
        <ArrowRight size={16} className="ltr:rotate-180" aria-hidden="true" />
        {t("back")}
      </Link>
      <div className="mt-[16px]">
        <PostCard post={post} signedIn={!!viewerId} detail />
      </div>
      <CommentSection postId={post.id} comments={comments} signedIn={!!viewerId} name={name} seed={viewerId ?? post.id} />
      <p className="mt-[28px] text-center text-[12px] text-[#6B645C]">{t("disclaimer")}</p>
    </main>
  );
}

export default function PostPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  return (
    <Suspense fallback={<div className="mx-auto mt-[48px] h-[320px] max-w-[720px] animate-pulse rounded-[16px] bg-[#F5ECE6]" />}>
      <PostDetail params={params} />
    </Suspense>
  );
}