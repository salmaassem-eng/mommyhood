import { getTranslations } from "next-intl/server";
import { auth, signIn } from "../../auth";
import { Composer } from "./composer";

export async function ComposerGate() {
  const t = await getTranslations("Community");
  const session = await auth(); // بيقرا الكوكيز، فالصفحة لافّاه في Suspense

  if (!session?.user) {
    return (
      <form action={async () => { "use server"; await signIn("google"); }}>
        <button
          type="submit"
          className="flex w-full items-center justify-between gap-[12px] rounded-[24px] bg-white p-[16px] text-start shadow-[0_8px_24px_rgba(43,48,58,0.05)]"
        >
          <span className="text-[15px] text-[#6B645C]">{t("signInToShare")}</span>
          <span className="shrink-0 rounded-full bg-[#E88D67] px-[20px] py-[8px] text-[14px] font-semibold text-white">
            {t("signInButton")}
          </span>
        </button>
      </form>
    );
  }
  return <Composer name={session.user.name ?? ""} />;
}