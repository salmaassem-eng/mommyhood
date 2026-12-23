import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { auth, signIn, signOut } from "../../auth";
import { displayName } from "../../db/community-queries";
import { getProfile } from "../../db/sleep-queries";
import { UserMenu } from "./user-menu";
import { getMyAvatar } from "../../db/community-queries";

export async function AuthButton({
  variant = "dropdown",
}: {
  variant?: "dropdown" | "inline";
}) {
  await connection();
  const t = await getTranslations("Nav");
  const session = await auth();

  if (session?.user?.id) {
    const [profile, me] = await Promise.all([
      getProfile(session.user.id),
      getMyAvatar(session.user.id),
    ]);
    const name = displayName(
      profile?.nickname ?? null,
      session.user.name ?? null,
    );
    return (
      <UserMenu
        name={name}
        seed={session.user.id}
        avatar={me.src}
        profileLabel={t("profile")}
        signOutLabel={t("signOut")}
        signOutAction={async () => {
          "use server";
          await signOut();
        }}
        variant={variant}
      />
    );
  }

  return (
    <form
      action={async () => {
        "use server";
        await signIn("google");
      }}
    >
      <button className="rounded-full bg-[#E88D67] px-5 py-2.25 text-[14px] text-white transition-colors hover:bg-[#DE7F58]">
        {t("signIn")}
      </button>
    </form>
  );
}
