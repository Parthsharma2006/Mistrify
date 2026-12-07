"use client";

import React, { useState } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import { LOCALITIES } from "@/lib/constants";
import { LocalityPickerSheet } from "@/components/shared/LocalityPickerSheet";

interface LocalitySelectProps {
  label?: string;
  value: string;
  onChange: (locality: string) => void;
}

export function LocalitySelect({
  label = "Your locality",
  value,
  onChange,
}: LocalitySelectProps) {
  const [open, setOpen] = useState(false);

  const matched = LOCALITIES.find(
    (l) => l.name.toLowerCase() === value.toLowerCase()
  );

  const displayValue = matched
    ? matched.city.toLowerCase() === matched.name.toLowerCase()
      ? `${matched.name}, ${matched.state}`
      : `${matched.name}, ${matched.city} (${matched.state})`
    : value || "Select city or locality across India";

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#111022] tracking-wide">
        {label}
      </label>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-2xl bg-white border border-black/[0.09] text-sm text-[#111022] px-3.5 py-3 min-h-[48px] shadow-[0_1px_2px_rgba(17,16,34,0.02)] flex items-center justify-between gap-2 text-left hover:border-[#5925DC]/40 transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <MapPin className="w-4 h-4 text-[#5925DC] shrink-0" />
          <span className={`truncate ${value ? "text-[#111022]" : "text-[#A19EB3]"}`}>
            {displayValue}
          </span>
        </span>
        <ChevronDown className="w-4 h-4 text-[#64617A] shrink-0" />
      </button>

      <LocalityPickerSheet
        open={open}
        onClose={() => setOpen(false)}
        value={value}
        onSelect={onChange}
      />
    </div>
  );
}
