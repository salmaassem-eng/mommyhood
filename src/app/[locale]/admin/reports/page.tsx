import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { auth } from "../../../../auth";
import { routing } from "../../../../i18n/routing";
import { Link } from "../../../../i18n/navigation";
import { getOpenReports, getSuspendedUsers } from "../../../../db/admin-queries";
import { dismissReport, removeReported, suspendAuthor, unsuspendUser } from "../../../../app/actions/admin";
import { isAdminEmail } from "../../../../lib/admin";

async function Reports() {
  await connection();
  const session = await auth();
  if (!session?.user?.id || !isAdminEmail(session.user.email)) notFound(); // مش بنكشف إن الصفحة موجودة

  const t = await getTranslations("Admin");
  const tc = await getTranslations("Community");
  const [open, suspended] = await Promise.all([getOpenReports(), getSuspendedUsers()]);

  const btn = "rounded-full px-[16px] py-[7px] text-[13px] transition-opacity hover:opacity-90";

  return (
    <>
      {open.length === 0 ? (
        <p className="rounded-[16px] bg-[#F5ECE6] p-[28px] text-center text-[15px] text-[#6B645C]">{t("empty")}</p>
      ) : (
        <ul className="space-y-[14px]">
          {open.map((g) => (
            <li key={`${g.type}-${g.id}`} className="rounded-[16px] border-[1px] border-[#F5ECE6] bg-white p-[16px]">
              <div className="flex flex-wrap items-center gap-[8px] text-[13px]">
                <span className="rounded-full bg-[#2B303A] px-[10px] py-[3px] text-white">
                  {g.type === "post" ? t("post") : t("comment")}
                </span>
                <span className="rounded-full bg-[#D96B6B]/15 px-[10px] py-[3px] text-[#D96B6B]">
                  {t("reports", { count: g.count })}
                </span>
                {g.reasons.map((r) => (
                  <span key={r.reason ?? "none"} className="rounded-full bg-[#F5ECE6] px-[10px] py-[3px] text-[#2B303A]">
                    {tc(`reasons.${r.reason ?? "other"}`)} × {r.n}
                  </span>
                ))}
              </div>

              {g.content ? (
                <>
                  <p dir="auto" className="mt-[10px] whitespace-pre-line text-[15px] leading-[1.9] text-[#2B303A]">
                    {g.content.body}
                  </p>
                  <p className="mt-[6px] text-[12px] text-[#6B645C]">
                    {t("by")}: {g.content.authorName ?? "-"} ({g.content.authorEmail})
                    {g.content.anonymous ? ` ${t("anonymousNote")}` : ""}
                  </p>
                  <Link
                    href={`/community/post/${g.content.postId}`}
                    className="mt-[6px] inline-block text-[13px] text-[#E88D67] underline underline-offset-4"
                  >
                    {t("open")}
                  </Link>
                </>
              ) : (
                <p className="mt-[10px] text-[14px] text-[#6B645C]">{t("gone")}</p>
              )}

              <div className="mt-[12px] flex flex-wrap gap-[8px]">
                {g.content && (
                  <>
                    <form action={removeReported.bind(null, g.type, g.id)}>
                      <button className={`${btn} bg-[#D96B6B] text-white`}>{t("remove")}</button>
                    </form>
                    <form action={suspendAuthor.bind(null, g.type, g.id)}>
                      <button className={`${btn} bg-[#2B303A] text-white`}>{t("suspend")}</button>
                    </form>
                  </>
                )}
                <form action={dismissReport.bind(null, g.type, g.id)}>
                  <button className={`${btn} border-[1px] border-[#E88D67] text-[#2B303A]`}>{t("dismiss")}</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-[36px] text-[20px] text-[#2B303A]">{t("suspendedTitle")}</h2>
      {suspended.length === 0 ? (
        <p className="mt-[8px] text-[14px] text-[#6B645C]">{t("noSuspended")}</p>
      ) : (
        <ul className="mt-[10px] space-y-[8px]">
          {suspended.map((u) => (
            <li key={u.id} className="flex items-center justify-between gap-[10px] rounded-[12px] bg-[#F5ECE6] p-[12px] text-[14px]">
              <span>{u.name ?? "-"} ({u.email})</span>
              <form action={unsuspendUser.bind(null, u.id)}>
                <button className={`${btn} border-[1px] border-[#2B303A] text-[#2B303A]`}>{t("unsuspend")}</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default async function AdminReportsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Admin");

  return (
    <main className="mx-auto max-w-[760px] px-[20px] py-[32px] md:py-[48px]">
      <h1 className="mb-[20px] text-[32px] text-[#2B303A]">{t("title")}</h1>
      <Suspense fallback={<div className="h-[240px] animate-pulse rounded-[16px] bg-[#F5ECE6]" />}>
        <Reports />
      </Suspense>
    </main>
  );
}