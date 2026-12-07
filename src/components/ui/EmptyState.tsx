import React from "react";

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-6 bg-white rounded-3xl border border-[#ECE9F6] shadow-card">
      <div className="w-14 h-14 rounded-2xl bg-[#F2EEFC] text-[#5925DC] flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="font-heading text-base font-bold text-[#17152B] mb-1">
        {title}
      </h3>
      <p className="text-sm text-[#77738B] max-w-[260px] leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5 w-full max-w-[220px]">{action}</div>}
    </div>
  );
}
