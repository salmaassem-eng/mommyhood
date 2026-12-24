import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { connection } from "next/server";
import { auth } from "../../../../../auth";
import { routing } from "../../../../../i18n/routing";
import { Link } from "../../../../../i18n/navigation";
import { displayName, getComments, getPost } from "../../../../../db/community-queries";
import { getProfile } from "../../../../../db/sleep-queries";
import { PostCard } from "../../../../../components/community/post-card";
import { CommentSection } from "../../../../../components/community/comment-section";
import {getMyAvatar} from "@/db/community-queries";

async function PostDetail({ params }: { params: Promise<{ locale: string; id: string }> }) {
  await connection();
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Community");
  const session = await auth();
  const viewerId = session?.user?.id ?? null;
   const [post, comments, profile, me] = await Promise.all([
    getPost(id, viewerId),
    getComments(id, viewerId),
    viewerId ? getProfile(viewerId) : null,
    viewerId ? getMyAvatar(viewerId) : null,
  ]);
  if (!post) notFound();
  const name = displayName(profile?.nickname ?? null, session?.user?.name ?? null) ?? "";

  return (
    <main className="mx-auto max-w-180 px-5 py-8 md:py-12">
      <Link href="/community" className="inline-flex items-center gap-1.5 text-[14px] text-[#6B645C] hover:text-[#E88D67]">
        <ArrowRight size={16} className="ltr:rotate-180" aria-hidden="true" />
        {t("back")}
      </Link>
      <div className="mt-4">
        <PostCard post={post} signedIn={!!viewerId} detail />
      </div>
      <CommentSection postId={post.id} comments={comments} signedIn={!!viewerId} name={name} seed={viewerId ?? post.id} avatar={me?.src ?? null} />
      <p className="mt-7 text-center text-[12px] text-[#6B645C]">{t("disclaimer")}</p>
    </main>
  );
}

export default function PostPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  return (
    <Suspense fallback={<div className="mx-auto mt-12 h-80 max-w-180 animate-pulse rounded-2xl bg-[#F5ECE6]" />}>
      <PostDetail params={params} />
    </Suspense>
  );
}