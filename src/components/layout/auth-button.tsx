import { getTranslations } from "next-intl/server";
import { auth, signIn, signOut } from "../../auth";
import { Link } from "../../i18n/navigation";
import { displayName } from "../../db/community-queries";
import { getProfile } from "../../db/sleep-queries";
import { Avatar } from "../community/avatar";

export async function AuthButton() {
  const t = await getTranslations("Nav");
  const session = await auth();

  if (session?.user?.id) {
    const profile = await getProfile(session.user.id);
    const name = displayName(profile?.nickname ?? null, session.user.name ?? null);
    return (
      <div className="flex items-center gap-[8px]">
        <Link
          href="/profile"
          className="flex items-center gap-[8px] rounded-full border-[1px] border-[#F5ECE6] bg-white py-[4px] ps-[4px] pe-[14px] text-[14px] text-[#2B303A] transition-colors hover:bg-[#F5ECE6]"
        >
          <Avatar name={name} seed={session.user.id} size={30} />
          {t("profile")}
        </Link>
        <form action={async () => { "use server"; await signOut(); }}>
          <button className="rounded-full px-[12px] py-[8px] text-[13px] text-[#6B645C] hover:text-[#E88D67]">
            {t("signOut")}
          </button>
        </form>
      </div>
    );
  }

  return (
    <form action={async () => { "use server"; await signIn("google"); }}>
      <button className="rounded-full bg-[#E88D67] px-[20px] py-[9px] text-[14px] text-white transition-colors hover:bg-[#DE7F58]">
        {t("signIn")}
      </button>
    </form>
  );
}