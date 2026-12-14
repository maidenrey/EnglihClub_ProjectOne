import type { ButtonHTMLAttributes, ReactNode } from "react";

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

const variants: Record<NonNullable<PillButtonProps["variant"]>, string> = {
  primary:
    "bg-[#1E3A8A] text-white shadow-sm shadow-[#1E3A8A]/20 hover:bg-[#0F172A] focus-visible:ring-[#1E3A8A]",
  secondary:
    "bg-slate-100 text-[#0F172A] hover:bg-slate-200 focus-visible:ring-[#1E3A8A]",
  outline:
    "border border-slate-200 bg-white/80 backdrop-blur-md text-[#0F172A] hover:bg-white hover:border-[#1E3A8A]/40 focus-visible:ring-[#1E3A8A]",
  danger:
    "bg-[#991B1B] text-white hover:bg-[#7F1D1D] focus-visible:ring-[#991B1B]",
};

const sizes: Record<NonNullable<PillButtonProps["size"]>, string> = {
  sm: "px-3.5 py-1.5 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3 text-sm",
};

export function PillButton({
  variant = "primary",
  size = "md",
  className = "",
  children,
  disabled,
  ...props
}: PillButtonProps) {
  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
