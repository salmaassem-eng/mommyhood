import { Suspense } from "react";
import { auth, signIn, signOut } from "../../../auth";

async function AuthSection() {
  const session = await auth(); // بتقرا الكوكيز 
    return session?.user?.id ? (
    <>
      <p>أهلًا {session.user.name} ({session.user.id})</p>
      <form action={async () => { "use server"; await signOut(); }}>
        <button className="mt-3 rounded-xl bg-[#E88D67] px-4 py-2 text-white">خروج</button>
      </form>
    </>
  ) : (
    <form action={async () => { "use server"; await signIn("google"); }}>
      <button className="rounded-xl bg-[#E88D67] px-4 py-2 text-white">دخول بجوجل</button>
    </form>
  );
}

export default function Page() {
  return (
    <main className="p-6">
      <Suspense fallback={<p className="text-[#6B645C]">جاري التحميل...</p>}>
        <AuthSection />
      </Suspense>
    </main>
  );
}