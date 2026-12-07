"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, MapPin, Search } from "lucide-react";
import { INDIAN_STATES, LOCALITIES } from "@/lib/constants";
import { BottomSheet } from "@/components/ui/BottomSheet";

interface LocalityPickerSheetProps {
  open: boolean;
  onClose: () => void;
  value: string;
  onSelect: (localityName: string) => void;
}

export function LocalityPickerSheet({
  open,
  onClose,
  value,
  onSelect,
}: LocalityPickerSheetProps) {
  const [query, setQuery] = useState("");
  const [selectedState, setSelectedState] = useState<string>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LOCALITIES.filter((loc) => {
      if (selectedState !== "All" && loc.state !== selectedState) return false;
      if (!q) return true;
      return (
        loc.name.toLowerCase().includes(q) ||
        loc.city.toLowerCase().includes(q) ||
        loc.state.toLowerCase().includes(q)
      );
    });
  }, [query, selectedState]);

  const exactMatch = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return false;
    return LOCALITIES.some((l) => l.name.toLowerCase() === q);
  }, [query]);

  function handleClose() {
    setQuery("");
    onClose();
  }

  function handlePick(name: string) {
    setQuery("");
    onSelect(name);
    onClose();
  }

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      title="Select location across India"
      subtitle="Maharashtra, Gujarat, Jharkhand & all Indian states"
    >
      <div className="space-y-3">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-[#7B7890] absolute left-3.5 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city, town, or state (e.g. Surat, Ranchi, Nashik)"
            className="w-full rounded-2xl bg-[#F7F7FA] border border-black/[0.08] pl-10 pr-4 py-2.5 text-sm text-[#111022] placeholder:text-[#8E8B9E] focus:outline-none focus:border-[#5925DC]"
          />
        </div>

        {/* State quick-filter pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {["All", ...INDIAN_STATES].map((st) => {
            const active = selectedState === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedState(st)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border shrink-0 transition-colors cursor-pointer ${
                  active
                    ? "bg-[#111022] border-[#111022] text-white"
                    : "bg-white border-black/[0.08] text-[#524F66] hover:border-[#5925DC]/35"
                }`}
              >
                {st === "All" ? "All India" : st}
              </button>
            );
          })}
        </div>

        {query.trim() && !exactMatch && (
          <button
            type="button"
            onClick={() => handlePick(query.trim())}
            className="w-full p-3 rounded-2xl bg-[#F1EDFD] border border-[#5925DC]/20 text-left flex items-center justify-between text-xs font-bold text-[#4318B8] cursor-pointer"
          >
            <span>Use &ldquo;{query.trim()}&rdquo; as my location</span>
            <span>Select →</span>
          </button>
        )}

        <div className="space-y-2 max-h-[45dvh] overflow-y-auto pr-0.5">
          {filtered.length === 0 ? (
            <p className="text-xs text-[#64617A] text-center py-6">
              No matching city found. Use the custom option above to enter any town or locality.
            </p>
          ) : (
            filtered.map((loc) => {
              const active = loc.name.toLowerCase() === value.toLowerCase();
              const sub =
                loc.city.toLowerCase() === loc.name.toLowerCase()
                  ? loc.state
                  : `${loc.city}, ${loc.state}`;
              return (
                <button
                  key={`${loc.state}-${loc.city}-${loc.name}`}
                  type="button"
                  onClick={() => handlePick(loc.name)}
                  className={`w-full p-3.5 rounded-2xl border flex items-center justify-between transition-colors cursor-pointer ${
                    active
                      ? "bg-[#F1EDFD] border-[#5925DC] text-[#4318B8]"
                      : "bg-white border-black/[0.06] text-[#111022] hover:bg-[#FAFAFC]"
                  }`}
                >
                  <div className="flex items-center gap-3 text-left min-w-0">
                    <MapPin className="w-4 h-4 text-[#5925DC] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{loc.name}</p>
                      <p className="text-xs text-[#64617A] truncate">{sub}</p>
                    </div>
                  </div>
                  {active && (
                    <CheckCircle2 className="w-5 h-5 text-[#5925DC] shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </BottomSheet>
  );
}
