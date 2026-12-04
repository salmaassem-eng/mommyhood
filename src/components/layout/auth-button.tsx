import { getTranslations } from "next-intl/server";
import { auth, signIn, signOut } from "../../auth";

const pill =
  "rounded-full px-[20px] py-[9px] text-[14px] font-semibold transition-colors";

export async function AuthButton() {
  const t = await getTranslations("Nav");
  const session = await auth(); 

  if (session?.user) {
    return (
      <form action={async () => { "use server"; await signOut(); }}>
        <button className={`${pill} border-[1px] border-[#2B303A] text-[#2B303A] hover:bg-[#F5ECE6]`}>
          {t("signOut")}
        </button>
      </form>
    );
  }
  return (
    <form action={async () => { "use server"; await signIn("google"); }}>
      <button className={`${pill} bg-[#E88D67] text-white hover:bg-[#DE7F58]`}>
        {t("signIn")}
      </button>
    </form>
  );
}