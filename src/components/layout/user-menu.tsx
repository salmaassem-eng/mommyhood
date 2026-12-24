"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, UserRound } from "lucide-react";
import { Link } from "../../i18n/navigation";
import { Avatar } from "../community/avatar";

type Props = {
  name: string | null;
  seed: string;
  avatar: string | null;
  profileLabel: string;
  signOutLabel: string;
  signOutAction: () => Promise<void>;
  variant: "dropdown" | "inline";
};

const itemClass =
  "flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-start text-[15px] text-[#2B303A] transition-colors hover:bg-[#F5ECE6]";

export function UserMenu({ name, seed, avatar, profileLabel, signOutLabel, signOutAction, variant }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // على الموبايل: قايمة مفرودة جوا القايمة الرئيسية
  if (variant === "inline") {
    return (
      <div className="w-full">
        <div className="flex items-center gap-2.5 px-1 pb-1.5">
          <Avatar name={name} seed={seed} size={36} src={avatar} />
          {name && <span className="text-[16px] text-[#2B303A]">{name}</span>}
        </div>
        <Link href="/profile" className={itemClass}>
          <UserRound size={18} aria-hidden="true" />
          {profileLabel}
        </Link>
        <form action={signOutAction}>
          <button type="submit" className={`${itemClass} hover:text-[#D96B6B]`}>
            <LogOut size={18} aria-hidden="true" />
            {signOutLabel}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={profileLabel}
        onClick={() => setOpen((o) => !o)}
        className={`block rounded-full ring-2 transition-shadow ${
          open ? "ring-[#E88D67]" : "ring-transparent hover:ring-[#E88D67]/60"
        }`}
      >
        <Avatar name={name} seed={seed} size={38} src={avatar} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="absolute end-0 top-[calc(100%+10px)] z-50 w-52.5 origin-top rounded-2xl border border-[#F5ECE6] bg-white p-1.5 shadow-[0_16px_40px_rgba(43,48,58,0.14)]"
          >
            {name && (
              <p className="truncate px-3 pb-1.5 pt-2 text-[13px] text-[#6B645C]">{name}</p>
            )}
            <Link href="/profile" role="menuitem" onClick={() => setOpen(false)} className={itemClass}>
              <UserRound size={18} aria-hidden="true" />
              {profileLabel}
            </Link>
            <form action={signOutAction}>
              <button type="submit" role="menuitem" className={`${itemClass} hover:text-[#D96B6B]`}>
                <LogOut size={18} aria-hidden="true" />
                {signOutLabel}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}