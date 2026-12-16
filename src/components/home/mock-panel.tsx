import type { ReactNode } from "react";

export function MockPanel({ children }: { children: ReactNode }) {
  return (
    <div className="relative rounded-[20px] bg-[#F5ECE6] p-5 pb-12 md:p-9 md:pb-14">
      {children}
    </div>
  );
}