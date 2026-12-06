import type { ReactNode } from "react";

export function MockPanel({ children }: { children: ReactNode }) {
  return (
    <div className="relative rounded-[32px] bg-[#F5ECE6] p-[20px] pb-[48px] md:p-[36px] md:pb-[56px]">
      {children}
    </div>
  );
}