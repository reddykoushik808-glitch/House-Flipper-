import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg" | "icon";
};

const variants = {
  primary: "bg-[#F97316] text-white shadow-[0_12px_28px_rgba(249,115,22,0.28)] hover:bg-[#ea6508]",
  outline: "border border-[#f3d8c4] bg-white text-[#5B341E] hover:border-[#F97316] hover:text-[#F97316]",
  ghost: "text-[#5B341E] hover:bg-[#fff1e6]"
};

const sizes = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-7 text-base",
  icon: "h-10 w-10 p-0"
};

export function Button({ className, variant = "primary", size = "md", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}
