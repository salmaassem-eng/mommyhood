"use client";
import { useState } from "react";
import { UserRound } from "lucide-react";

const COLORS = ["#E88D67", "#7A9E7E", "#8FA6D6", "#D4A017", "#4FA8BC", "#D96B6B"];
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function Avatar({
  name, seed, size = 40, anonymous = false, src = null,
}: { name: string | null; seed: string; size?: number; anonymous?: boolean; src?: string | null }) {
  const [failed, setFailed] = useState(false);

  // الصورة بتظهر بس لو مش مجهولة وسليمة
  if (src && !anonymous && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }

  const color = anonymous ? "#9A928A" : COLORS[hash(seed) % COLORS.length];
  const initial = (name?.trim().charAt(0) || "").toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-full text-white"
      style={{ width: size, height: size, backgroundColor: color, fontSize: size * 0.42 }}
    >
      {anonymous || !initial ? <UserRound size={size * 0.5} /> : initial}
    </span>
  );
}