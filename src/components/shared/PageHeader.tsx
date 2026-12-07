"use client";

import React from "react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  rightSlot?: React.ReactNode;
  step?: number;
  totalSteps?: number;
}

export function PageHeader({
  title,
  subtitle,
  backHref,
  rightSlot,
  step,
  totalSteps = 4,
}: PageHeaderProps) {
  const router = useRouter();
  const progress =
    step && totalSteps ? Math.min(100, Math.round((step / totalSteps) * 100)) : null;

  return (
    <header className="sticky top-0 z-30 bg-[#F7F7FA]/90 backdrop-blur-xl border-b border-black/[0.06]">
      <div className="px-4 py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => (backHref ? router.push(backHref) : router.back())}
            aria-label="Go back"
            className="w-10 h-10 rounded-full bg-white border border-black/[0.08] shadow-[0_1px_3px_rgba(17,16,34,0.06)] flex items-center justify-center text-[#111022] hover:border-[#5925DC]/35 active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4.5 h-4.5" />
          </button>
          <div className="min-w-0">
            <h1 className="font-heading text-base font-bold text-[#111022] truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-[#64617A] truncate">{subtitle}</p>
            )}
          </div>
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
      {progress !== null && (
        <div className="h-[3px] w-full bg-black/[0.05]">
          <div
            className="h-full bg-gradient-to-r from-[#5925DC] to-[#8B5CF6] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </header>
  );
}
