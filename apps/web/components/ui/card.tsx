import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-2xl border border-[#F1E6DA] bg-white/90 shadow-[0_18px_60px_rgba(91,52,30,0.08)]", className)}
      {...props}
    />
  );
}
