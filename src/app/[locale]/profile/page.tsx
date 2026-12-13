import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { auth } from "../../../auth";
import { routing } from "../../../i18n/routing";
import { ProfileView } from "../../../components/community/profile-view";
import { SignInCard } from "../../../components/community/signin-card";

async function Owner({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const t = await getTranslations("Profile");
  const sp = await searchParams;
  const session = await auth();
  if (!session?.user?.id) return <SignInCard text={t("signInTitle")} button={t("signIn")} />;
  return <ProfileView userId={session.user.id} viewerId={session.user.id} tab={sp.tab} />;
}

export default async function ProfilePage({
  params, searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <main className="mx-auto max-w-[720px] px-[20px] py-[32px] md:py-[48px]">
      <Suspense fallback={<div className="h-[320px] animate-pulse rounded-[20px] bg-[#F5ECE6]" />}>
        <Owner searchParams={searchParams} />
      </Suspense>
    </main>
  );
}