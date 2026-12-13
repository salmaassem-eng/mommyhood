"use client";
import { useState } from "react";
import { Check, Link2 } from "lucide-react";

export function CopyLink({ label, done }: { label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* المتصفح منع النسخ */ }
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="flex items-center gap-[8px] rounded-full border-[1px] border-[#E88D67] px-[18px] py-[10px] text-[14px] text-[#2B303A] transition-colors hover:bg-[#F5ECE6]"
    >
      {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
      {copied ? done : label}
    </button>
  );
}