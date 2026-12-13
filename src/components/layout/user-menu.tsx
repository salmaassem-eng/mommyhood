"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, UserRound } from "lucide-react";
import { Link } from "../../i18n/navigation";
import { Avatar } from "../community/avatar";

type Props = {
  name: string | null;
  seed: string;
  profileLabel: string;
  signOutLabel: string;
  signOutAction: () => Promise<void>;
  variant: "dropdown" | "inline";
};

const itemClass =
  "flex w-full items-center gap-[10px] rounded-[10px] px-[12px] py-[10px] text-start text-[15px] text-[#2B303A] transition-colors hover:bg-[#F5ECE6]";

export function UserMenu({ name, seed, profileLabel, signOutLabel, signOutAction, variant }: Props) {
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
        <div className="flex items-center gap-[10px] px-[4px] pb-[6px]">
          <Avatar name={name} seed={seed} size={36} />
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
        className={`block rounded-full ring-[2px] transition-shadow ${
          open ? "ring-[#E88D67]" : "ring-transparent hover:ring-[#E88D67]/60"
        }`}
      >
        <Avatar name={name} seed={seed} size={38} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="absolute end-0 top-[calc(100%+10px)] z-50 w-[210px] origin-top rounded-[16px] border-[1px] border-[#F5ECE6] bg-white p-[6px] shadow-[0_16px_40px_rgba(43,48,58,0.14)]"
          >
            {name && (
              <p className="truncate px-[12px] pb-[6px] pt-[8px] text-[13px] text-[#6B645C]">{name}</p>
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