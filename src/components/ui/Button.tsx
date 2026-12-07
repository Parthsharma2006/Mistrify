"use client";

import React from "react";
import Link, { type LinkProps } from "next/link";
import { Loader2 } from "lucide-react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "success"
  | "danger"
  | "dark";
export type ButtonSize = "sm" | "md" | "lg";

export function getButtonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 font-semibold rounded-2xl transition-all duration-150 active:scale-[0.985] disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer tracking-[-0.01em]";

  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-gradient-to-b from-[#6432E8] to-[#4A1BC2] text-white shadow-primary-btn hover:brightness-105 ring-1 ring-inset ring-white/15",
    dark:
      "bg-gradient-to-b from-[#1E1B38] to-[#111022] text-white shadow-md shadow-[#111022]/20 hover:brightness-110 ring-1 ring-inset ring-white/10",
    secondary:
      "bg-[#F1EDFD] text-[#4318B8] hover:bg-[#E7E0FC] border border-[#5925DC]/10",
    outline:
      "bg-white text-[#111022] border border-black/[0.09] shadow-[0_1px_2px_rgba(17,16,34,0.03)] hover:border-[#5925DC]/35 hover:bg-[#FAFAFC]",
    ghost:
      "bg-transparent text-[#64617A] hover:text-[#111022] hover:bg-black/[0.04]",
    success:
      "bg-gradient-to-b from-[#12B07A] to-[#0B8A5E] text-white shadow-md shadow-[#0E9F6E]/25 hover:brightness-105 ring-1 ring-inset ring-white/15",
    danger:
      "bg-[#FEF2F2] text-[#C82828] border border-[#DC3E3E]/20 hover:bg-[#FEE2E2]",
  };

  const sizes: Record<ButtonSize, string> = {
    sm: "text-xs px-3.5 py-2 min-h-[38px] rounded-xl",
    md: "text-sm px-5 py-3 min-h-[48px]",
    lg: "text-[15px] px-6 py-3.5 min-h-[52px]",
  };

  return `${base} ${variants[variant]} ${sizes[size]} ${
    fullWidth ? "w-full" : ""
  } ${className}`;
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={getButtonClasses({ variant, size, fullWidth, className })}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}

interface LinkButtonProps extends LinkProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

export function LinkButton({
  children,
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  ...props
}: LinkButtonProps) {
  return (
    <Link
      className={getButtonClasses({ variant, size, fullWidth, className })}
      {...props}
    >
      {children}
    </Link>
  );
}
