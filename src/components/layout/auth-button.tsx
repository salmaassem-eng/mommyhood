import { getTranslations } from "next-intl/server";
import { auth, signIn } from "../../auth";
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
      <Link
        href="/profile"
        aria-label={t("profile")}
        title={t("profile")}
        className="block rounded-full ring-[2px] ring-transparent transition-shadow hover:ring-[#E88D67]/60"
      >
        <Avatar name={name} seed={session.user.id} size={38} />
      </Link>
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