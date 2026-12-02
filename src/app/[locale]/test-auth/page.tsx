import { Suspense } from "react";
import { auth, signIn, signOut } from "../../../auth";

async function AuthSection() {
  const session = await auth(); // بتقرا الكوكيز 
    return session?.user?.id ? (
    <>
      <p>أهلًا {session.user.name} ({session.user.id})</p>
      <form action={async () => { "use server"; await signOut(); }}>
        <button className="mt-[12px] rounded-[12px] bg-[#E88D67] px-[16px] py-[8px] text-white">خروج</button>
      </form>
    </>
  ) : (
    <form action={async () => { "use server"; await signIn("google"); }}>
      <button className="rounded-[12px] bg-[#E88D67] px-[16px] py-[8px] text-white">دخول بجوجل</button>
    </form>
  );
}

export default function Page() {
  return (
    <main className="p-[24px]">
      <Suspense fallback={<p className="text-[#6B645C]">جاري التحميل...</p>}>
        <AuthSection />
      </Suspense>
    </main>
  );
}