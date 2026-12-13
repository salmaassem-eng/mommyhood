import { signIn } from "../../auth";

export function SignInCard({ text, button }: { text: string; button: string }) {
  return (
    <form action={async () => { "use server"; await signIn("google"); }}>
      <button
        type="submit"
        className="flex w-full items-center justify-between gap-[12px] rounded-[16px] bg-white p-[16px] text-start shadow-[0_8px_24px_rgba(43,48,58,0.05)]"
      >
        <span className="text-[15px] text-[#6B645C]">{text}</span>
        <span className="shrink-0 rounded-full bg-[#E88D67] px-[20px] py-[8px] text-[14px] text-white">{button}</span>
      </button>
    </form>
  );
}