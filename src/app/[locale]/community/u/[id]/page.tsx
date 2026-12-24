// another profile 

import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { auth } from "../../../../../auth";
import { routing } from "../../../../../i18n/routing";
import { ProfileView } from "../../../../../components/community/profile-view";

async function PublicProfile({
  params, searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  await connection();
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
    <main className="mx-auto max-w-180 px-5 py-8 md:py-12">
      <Suspense fallback={<div className="h-80 animate-pulse rounded-[20px] bg-[#F5ECE6]" />}>
        <PublicProfile params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}