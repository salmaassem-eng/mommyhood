import { auth, signIn, signOut } from "./../../auth";

export default async function Page() {
  const session = await auth();
  return (
    <main className="p-[24px]">
      {session?.user ? (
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
      )}
    </main>
  );
}