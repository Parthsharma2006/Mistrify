"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, Info, Sun, Sunrise, Sunset } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { getBookingDraft, saveBookingDraft } from "@/lib/booking-draft";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { CustomerBottomNav } from "@/components/customer/CustomerBottomNav";

interface SlotState {
  id: string;
  label: string;
  period: "Morning" | "Afternoon" | "Evening";
  startHour: number;
  available: boolean;
  availableProviderCount: number;
  isPastToday: boolean;
}

function buildNext7Days() {
  const days: Array<{
    iso: string;
    dayShort: string;
    dayNum: string;
    monthShort: string;
    isToday: boolean;
  }> = [];
  const base = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    days.push({
      iso,
      dayShort: d.toLocaleDateString("en-US", { weekday: "short" }),
      dayNum: String(d.getDate()),
      monthShort: d.toLocaleDateString("en-US", { month: "short" }),
      isToday: i === 0,
    });
  }
  return days;
}

export default function SchedulePage() {
  const router = useRouter();
  const dates = useMemo(() => buildNext7Days(), []);

  const [category, setCategory] = useState<"plumbing" | "electrical">("plumbing");
  const [locality, setLocality] = useState("Koramangala");
  const [selectedDate, setSelectedDate] = useState(dates[0].iso);
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [slots, setSlots] = useState<SlotState[]>([]);
  const [usesDemo, setUsesDemo] = useState(false);
  const [localityScope, setLocalityScope] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const draft = getBookingDraft();
    if (!draft) {
      router.replace("/customer");
      return;
    }
    setCategory(draft.category || "plumbing");
    const loc =
      draft.locality ||
      window.localStorage.getItem("mistrify_locality") ||
      "Koramangala";
    setLocality(loc);
    if (draft.scheduledDate) setSelectedDate(draft.scheduledDate);
    if (draft.timeSlot) setSelectedSlot(draft.timeSlot);
  }, [router]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    apiClient
      .getAvailability({ category, locality, date: selectedDate })
      .then((res) => {
        if (!active) return;
        setSlots(res.slots);
        setUsesDemo(res.usesDemoProviders);
        setLocalityScope(res.localityScope);
        // Clear selectedSlot if unavailable on newly picked date
        if (selectedSlot) {
          const match = res.slots.find((s) => s.id === selectedSlot);
          if (!match || !match.available) {
            setSelectedSlot("");
          }
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, locality, selectedDate]);

  function handleFindPros() {
    const slotObj = slots.find((s) => s.id === selectedSlot);
    if (!slotObj || !slotObj.available) {
      setError("Please select an available time slot.");
      return;
    }
    saveBookingDraft({
      scheduledDate: selectedDate,
      timeSlot: slotObj.id,
      timeSlotLabel: slotObj.label,
      locality,
    });
    router.push("/customer/book/professionals");
  }

  const periods: Array<{
    key: "Morning" | "Afternoon" | "Evening";
    icon: React.ReactNode;
  }> = [
    { key: "Morning", icon: <Sunrise className="w-4 h-4 text-[#F59E0B]" /> },
    { key: "Afternoon", icon: <Sun className="w-4 h-4 text-[#5925DC]" /> },
    { key: "Evening", icon: <Sunset className="w-4 h-4 text-[#8B5CF6]" /> },
  ];

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      <PageHeader
        title="Schedule Service"
        subtitle="Step 3 of 4 · Date & time"
        backHref="/customer/book/describe"
        step={3}
        totalSteps={4}
      />

      <main className="px-5 py-5 space-y-6 flex-1">
        {/* Date Selector */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-sm font-bold text-[#17152B] flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#5925DC]" />
              Select preferred date
            </h2>
            <span className="text-xs text-[#77738B]">{localityScope || locality}</span>
          </div>

          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {dates.map((d) => {
              const active = d.iso === selectedDate;
              return (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => setSelectedDate(d.iso)}
                  className={`min-w-[66px] py-3 px-2.5 rounded-2xl border flex flex-col items-center transition-all shrink-0 cursor-pointer ${
                    active
                      ? "bg-[#111022] border-[#111022] text-white shadow-md"
                      : "bg-white border-black/[0.07] text-[#111022] hover:border-[#5925DC]/35"
                  }`}
                >
                  <span
                    className={`text-[10px] font-semibold uppercase ${
                      active ? "text-white/80" : "text-[#77738B]"
                    }`}
                  >
                    {d.isToday ? "Today" : d.dayShort}
                  </span>
                  <span className="font-heading text-lg font-extrabold mt-0.5">
                    {d.dayNum}
                  </span>
                  <span
                    className={`text-[10px] ${
                      active ? "text-white/80" : "text-[#77738B]"
                    }`}
                  >
                    {d.monthShort}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Time Slots */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-sm font-bold text-[#17152B] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#5925DC]" />
              Available time slots
            </h2>
            <div className="flex items-center gap-2 text-[10px] text-[#77738B]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#16A56A]" /> Open
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#D5D0E6]" /> Full
              </span>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full rounded-2xl" />
              <Skeleton className="h-20 w-full rounded-2xl" />
            </div>
          ) : (
            <div className="space-y-4">
              {periods.map(({ key, icon }) => {
                const group = slots.filter((s) => s.period === key);
                if (group.length === 0) return null;
                return (
                  <div key={key} className="space-y-2">
                    <p className="text-xs font-bold text-[#5E5973] flex items-center gap-1.5">
                      {icon}
                      {key}
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      {group.map((slot) => {
                        const isSelected = selectedSlot === slot.id;
                        const isAvail = slot.available;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            disabled={!isAvail}
                            onClick={() => {
                              setSelectedSlot(slot.id);
                              setError("");
                            }}
                            className={`p-3.5 rounded-2xl border text-left transition-all ${
                              !isAvail
                                ? "bg-[#F3F1FA] border-[#E7E3F3] text-[#A29DB5] cursor-not-allowed opacity-70"
                                : isSelected
                                ? "bg-[#5925DC] border-[#5925DC] text-white shadow-primary-btn cursor-pointer"
                                : "bg-white border-[#ECE9F6] text-[#17152B] hover:border-[#5925DC]/40 cursor-pointer"
                            }`}
                          >
                            <p className="text-xs font-bold">{slot.label}</p>
                            <p
                              className={`text-[10px] mt-1 ${
                                !isAvail
                                  ? "text-[#A29DB5]"
                                  : isSelected
                                  ? "text-white/85"
                                  : "text-[#16A56A] font-semibold"
                              }`}
                            >
                              {isAvail
                                ? `${slot.availableProviderCount} Master${
                                    slot.availableProviderCount > 1 ? "s" : ""
                                  } available`
                                : slot.isPastToday
                                ? "Slot passed"
                                : "Unavailable"}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {usesDemo && (
            <div className="rounded-2xl bg-[#F2EEFC] border border-[#E2D9F9] px-3.5 py-2.5 flex items-start gap-2 text-[11px] text-[#5B5670]">
              <Info className="w-4 h-4 text-[#5925DC] shrink-0 mt-0.5" />
              <span>
                Availability reflects live schedules from registered &amp; seeded local professionals in {locality}.
              </span>
            </div>
          )}

          {error && (
            <div className="rounded-2xl bg-[#FEECEC] border border-[#DC4545]/20 px-4 py-3 text-xs font-medium text-[#C63333]">
              {error}
            </div>
          )}
        </section>

        <div className="pt-2">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={!selectedSlot}
            onClick={handleFindPros}
          >
            Find Professionals
          </Button>
        </div>
      </main>

      <CustomerBottomNav />
    </div>
  );
}
