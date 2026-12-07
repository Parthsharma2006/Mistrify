"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { getBookingDraft } from "@/lib/booking-draft";
import type { ProviderSummary } from "@/types";
import { PageHeader } from "@/components/shared/PageHeader";
import { MasterAvatar } from "@/components/shared/MasterAvatar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { CustomerBottomNav } from "@/components/customer/CustomerBottomNav";

export default function AvailableProfessionalsPage() {
  const router = useRouter();
  const [providers, setProviders] = useState<ProviderSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState("plumbing");
  const [locality, setLocality] = useState("Koramangala");
  const [scheduledDate, setScheduledDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [timeSlotLabel, setTimeSlotLabel] = useState("");

  // Filters
  const [minRating, setMinRating] = useState<number>(0);
  const [minExp, setMinExp] = useState<number>(0);
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(true);

  useEffect(() => {
    const draft = getBookingDraft();
    if (!draft || !draft.scheduledDate || !draft.timeSlot) {
      router.replace("/customer/book/schedule");
      return;
    }
    setCategory(draft.category);
    setLocality(draft.locality || "Koramangala");
    setScheduledDate(draft.scheduledDate);
    setTimeSlot(draft.timeSlot);
    setTimeSlotLabel(draft.timeSlotLabel || draft.timeSlot);
  }, [router]);

  useEffect(() => {
    if (!scheduledDate || !timeSlot) return;
    setLoading(true);
    apiClient
      .listProviders({
        category,
        locality,
        date: scheduledDate,
        timeSlot,
      })
      .then(setProviders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category, locality, scheduledDate, timeSlot]);

  const filteredProviders = useMemo(() => {
    return providers.filter((p) => {
      if (onlyAvailable && !p.isAvailableForSelectedSlot) return false;
      if (minRating > 0 && (p.rating ?? 0) < minRating) return false;
      if (minExp > 0 && p.experienceYears < minExp) return false;
      return true;
    });
  }, [providers, onlyAvailable, minRating, minExp]);

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      <PageHeader
        title="Available Professionals"
        subtitle={`${scheduledDate} · ${timeSlotLabel}`}
        backHref="/customer/book/schedule"
      />

      {/* Filter Bar */}
      <div className="bg-white border-b border-[#ECE9F6] px-5 py-3 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#17152B]">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#5925DC]" />
          <span>Filter professionals</span>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {/* Availability Toggle */}
          <button
            type="button"
            onClick={() => setOnlyAvailable((v) => !v)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border shrink-0 transition-colors cursor-pointer ${
              onlyAvailable
                ? "bg-[#E7F7F0] border-[#16A56A]/30 text-[#118253]"
                : "bg-[#F5F3FB] border-[#E3DFF1] text-[#5E5973]"
            }`}
          >
            {onlyAvailable ? "Available for slot ✓" : "Show all Masters"}
          </button>

          {/* Rating Filter */}
          {[
            { label: "All ratings", val: 0 },
            { label: "4.5★+", val: 4.5 },
            { label: "4.8★+", val: 4.8 },
          ].map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => setMinRating(opt.val)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border shrink-0 transition-colors cursor-pointer ${
                minRating === opt.val
                  ? "bg-[#EDE9FE] border-[#5925DC]/30 text-[#4216A8]"
                  : "bg-white border-[#E3DFF1] text-[#5E5973]"
              }`}
            >
              {opt.label}
            </button>
          ))}

          {/* Experience Filter */}
          {[
            { label: "Any exp", val: 0 },
            { label: "5+ yrs", val: 5 },
            { label: "8+ yrs", val: 8 },
          ].map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => setMinExp(opt.val)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border shrink-0 transition-colors cursor-pointer ${
                minExp === opt.val
                  ? "bg-[#EDE9FE] border-[#5925DC]/30 text-[#4216A8]"
                  : "bg-white border-[#E3DFF1] text-[#5E5973]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <main className="px-5 py-4 space-y-3.5 flex-1">
        {loading ? (
          <div className="space-y-3">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : filteredProviders.length === 0 ? (
          <EmptyState
            icon={<Briefcase className="w-6 h-6" />}
            title="No professionals match your filters"
            description="Try relaxing your rating or experience filters, or pick a different time slot."
            action={
              <Button
                variant="secondary"
                fullWidth
                onClick={() => {
                  setMinRating(0);
                  setMinExp(0);
                  setOnlyAvailable(false);
                }}
              >
                Reset Filters
              </Button>
            }
          />
        ) : (
          filteredProviders.map((pro) => (
            <Link
              key={pro.id}
              href={`/customer/book/professionals/${pro.id}`}
              className="block"
            >
              <Card interactive padding="md" className="space-y-3">
                <div className="flex gap-3.5 items-start">
                  <MasterAvatar
                    name={pro.name}
                    src={pro.avatarUrl}
                    sizeClass="w-16 h-16"
                    textClass="text-xl"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-heading text-base font-bold text-[#17152B] truncate">
                          {pro.name}
                        </h3>
                        <p className="text-xs text-[#5E5973] truncate">
                          {pro.specialization}
                        </p>
                      </div>
                      {pro.isVerified && (
                        <Badge variant="success" className="shrink-0">
                          <ShieldCheck className="w-3 h-3" />
                          Verified
                        </Badge>
                      )}
                    </div>

                    {/* Authentic stats row */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-[#5E5973]">
                      <span className="inline-flex items-center gap-1 font-bold text-[#17152B]">
                        <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                        {pro.rating !== null ? pro.rating.toFixed(1) : "New"}
                        {pro.reviewCount > 0 && (
                          <span className="font-normal text-[#77738B]">
                            ({pro.reviewCount})
                          </span>
                        )}
                      </span>

                      {pro.completedJobs > 0 && (
                        <span>{pro.completedJobs} jobs done</span>
                      )}

                      <span>{pro.experienceYears} yrs exp</span>
                    </div>
                  </div>
                </div>

                {/* Location & Slot Availability footer */}
                <div className="pt-2.5 border-t border-[#F1EEF8] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#77738B] min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-[#5925DC] shrink-0" />
                    <span className="truncate">
                      {pro.workingArea}
                      {pro.distanceKm !== null ? ` · ~${pro.distanceKm} km away` : ""}
                    </span>
                  </div>

                  {pro.isAvailableForSelectedSlot ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#16A56A] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Available {timeSlotLabel}
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-[#77738B] shrink-0">
                      Busy in this slot
                    </span>
                  )}
                </div>
              </Card>
            </Link>
          ))
        )}
      </main>

      <CustomerBottomNav />
    </div>
  );
}
