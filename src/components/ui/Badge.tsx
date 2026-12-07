import React from "react";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "purple" | "success" | "warning" | "error" | "neutral";
  className?: string;
}

export function Badge({
  children,
  variant = "neutral",
  className = "",
}: BadgeProps) {
  const styles: Record<NonNullable<BadgeProps["variant"]>, string> = {
    purple: "bg-[#F1EDFD] text-[#4519BE] border-[#5925DC]/15",
    success: "bg-[#ECFDF5] text-[#0B7A54] border-[#0E9F6E]/20",
    warning: "bg-[#FFFBEB] text-[#B45309] border-[#F59E0B]/25",
    error: "bg-[#FEF2F2] text-[#B91C1C] border-[#DC3E3E]/20",
    neutral: "bg-[#F4F3F8] text-[#524F66] border-black/[0.06]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
