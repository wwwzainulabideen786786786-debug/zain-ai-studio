import React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "amber";
type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-teal-500 text-slate-950 hover:bg-teal-400 active:bg-teal-600 font-semibold shadow-sm",
  secondary:
    "bg-white/[0.06] text-slate-100 border border-white/12 hover:bg-white/[0.11] active:bg-white/[0.08]",
  ghost:
    "bg-transparent text-slate-300 hover:bg-white/[0.07] hover:text-white active:bg-white/[0.1]",
  danger:
    "bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 active:bg-rose-500/30",
  amber:
    "bg-amber-500/15 text-amber-200 border border-amber-400/30 hover:bg-amber-500/25",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 text-xs rounded-lg gap-1.5",
  md: "min-h-11 px-4 text-sm rounded-lg gap-2",
  lg: "min-h-12 px-5 text-sm rounded-xl gap-2",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "secondary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/60",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    />
  );
}
