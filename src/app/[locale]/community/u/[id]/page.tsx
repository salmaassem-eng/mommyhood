// another profile 

import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { auth } from "../../../../../auth";
import { routing } from "../../../../../i18n/routing";
import { ProfileView } from "../../../../../components/community/profile-view";

async function PublicProfile({
  params, searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const sp = await searchParams;
  const session = await auth();
  return <ProfileView userId={id} viewerId={session?.user?.id ?? null} tab={sp.tab} />;
}

export default function UserPage({
  params, searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <main className="mx-auto max-w-[720px] px-[20px] py-[32px] md:py-[48px]">
      <Suspense fallback={<div className="h-[320px] animate-pulse rounded-[20px] bg-[#F5ECE6]" />}>
        <PublicProfile params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}