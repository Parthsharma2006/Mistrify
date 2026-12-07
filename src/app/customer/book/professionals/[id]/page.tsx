"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  Briefcase,
  Calendar,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { getBookingDraft, saveBookingDraft } from "@/lib/booking-draft";
import type { ProviderSummary } from "@/types";
import { PageHeader } from "@/components/shared/PageHeader";
import { MasterAvatar } from "@/components/shared/MasterAvatar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { RatingStars } from "@/components/ui/RatingStars";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { CustomerBottomNav } from "@/components/customer/CustomerBottomNav";

function ProviderProfileContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const isBrowse = searchParams.get("browse") === "true";

  const [provider, setProvider] = useState<ProviderSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [timeSlot, setTimeSlot] = useState<string>("");
  const [timeSlotLabel, setTimeSlotLabel] = useState<string>("");

  useEffect(() => {
    const draft = getBookingDraft();
    const loc =
      draft?.locality ||
      window.localStorage.getItem("mistrify_locality") ||
      "Koramangala";
    if (draft?.scheduledDate && draft?.timeSlot) {
      setSelectedDate(draft.scheduledDate);
      setTimeSlot(draft.timeSlot);
      setTimeSlotLabel(draft.timeSlotLabel || draft.timeSlot);
    }

    setLoading(true);
    apiClient
      .getProvider(params.id, {
        locality: loc,
        date: draft?.scheduledDate,
        timeSlot: draft?.timeSlot,
      })
      .then(setProvider)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params.id]);

  function handleBookThisPro() {
    if (!provider) return;
    const draft = getBookingDraft();
    if (
      !isBrowse &&
      draft &&
      draft.problemTitle &&
      draft.problemDescription &&
      draft.scheduledDate &&
      draft.timeSlot
    ) {
      saveBookingDraft({ providerId: provider.id });
      router.push("/customer/book/confirm");
      return;
    }

    // Came from Explore directory: kick off booking flow for this pro's category
    saveBookingDraft({
      category: provider.category as "plumbing" | "electrical",
      providerId: provider.id,
      locality: provider.workingArea,
    });
    router.push(`/customer/service/${provider.category}`);
  }

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      <PageHeader
        title="Professional Profile"
        backHref={isBrowse ? "/customer" : "/customer/book/professionals"}
      />

      <main className="px-5 py-5 space-y-5 flex-1">
        {loading ? (
          <div className="space-y-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : !provider ? (
          <Card>
            <p className="text-sm text-[#77738B]">Professional profile could not be loaded.</p>
          </Card>
        ) : (
          <>
            {/* Hero Profile Card */}
            <Card padding="lg" className="space-y-4">
              <div className="flex gap-4 items-center">
                <MasterAvatar
                  name={provider.name}
                  src={provider.avatarUrl}
                  sizeClass="w-20 h-20"
                  textClass="text-2xl"
                  roundedClass="rounded-3xl"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="purple" className="capitalize">
                      {provider.category}
                    </Badge>
                    {provider.isVerified && (
                      <Badge variant="success">
                        <ShieldCheck className="w-3 h-3" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <h2 className="font-heading text-xl font-extrabold text-[#17152B] mt-1.5">
                    {provider.name}
                  </h2>
                  <p className="text-xs text-[#5E5973] mt-0.5">
                    {provider.specialization}
                  </p>
                </div>
              </div>

              {/* Authentic Metrics Strip */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#F1EEF8] text-center">
                <div className="p-2 rounded-2xl bg-[#F8F7FC]">
                  <p className="text-sm font-extrabold text-[#17152B] inline-flex items-center gap-1 justify-center">
                    <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    {provider.rating !== null ? provider.rating.toFixed(1) : "New"}
                  </p>
                  <p className="text-[10px] text-[#77738B] mt-0.5">
                    {provider.reviewCount > 0
                      ? `${provider.reviewCount} review${provider.reviewCount > 1 ? "s" : ""}`
                      : "No reviews yet"}
                  </p>
                </div>

                <div className="p-2 rounded-2xl bg-[#F8F7FC]">
                  <p className="text-sm font-extrabold text-[#17152B]">
                    {provider.experienceYears} yrs
                  </p>
                  <p className="text-[10px] text-[#77738B] mt-0.5">Experience</p>
                </div>

                <div className="p-2 rounded-2xl bg-[#F8F7FC]">
                  <p className="text-sm font-extrabold text-[#17152B]">
                    {provider.completedJobs}
                  </p>
                  <p className="text-[10px] text-[#77738B] mt-0.5">Jobs done</p>
                </div>
              </div>
            </Card>

            {/* Selected Slot Banner when coming from booking flow */}
            {selectedDate && timeSlot && !isBrowse && (
              <Card className="bg-[#F4F0FE] border-[#5925DC]/20 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white text-[#5925DC] flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-[#5E5973]">
                      Selected appointment
                    </p>
                    <p className="text-xs font-bold text-[#17152B]">
                      {selectedDate} · {timeSlotLabel}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={provider.isAvailableForSelectedSlot ? "success" : "warning"}
                >
                  {provider.isAvailableForSelectedSlot ? "Available" : "Slot Busy"}
                </Badge>
              </Card>
            )}

            {/* About */}
            {provider.about && (
              <Card className="space-y-2">
                <h3 className="font-heading text-sm font-bold text-[#17152B]">
                  About
                </h3>
                <p className="text-xs text-[#5E5973] leading-relaxed">
                  {provider.about}
                </p>
              </Card>
            )}

            {/* Skills */}
            {provider.skills.length > 0 && (
              <Card className="space-y-2.5">
                <h3 className="font-heading text-sm font-bold text-[#17152B] flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-[#5925DC]" />
                  Skills &amp; expertise
                </h3>
                <div className="flex flex-wrap gap-2">
                  {provider.skills.map((skill) => (
                    <Badge key={skill} variant="neutral">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </Card>
            )}

            {/* Service Area & Working Hours */}
            <Card className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#5925DC] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-[#17152B]">Service area</p>
                  <p className="text-xs text-[#77738B] mt-0.5">
                    {provider.workingArea}
                    {provider.serviceAddress ? ` (${provider.serviceAddress})` : ""}
                    {provider.distanceKm !== null
                      ? ` · ~${provider.distanceKm} km away`
                      : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 pt-2 border-t border-[#F1EEF8]">
                <Clock className="w-4 h-4 text-[#5925DC] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-[#17152B]">Working hours</p>
                  <p className="text-xs text-[#77738B] mt-0.5">
                    {provider.workingDays.join(", ")} · {provider.workingHoursStart} –{" "}
                    {provider.workingHoursEnd}
                  </p>
                </div>
              </div>
            </Card>

            {/* Previous Customer Reviews */}
            <section className="space-y-2.5">
              <h3 className="font-heading text-sm font-bold text-[#17152B]">
                Customer reviews
              </h3>
              {!provider.reviews || provider.reviews.length === 0 ? (
                <Card>
                  <p className="text-xs text-[#77738B]">
                    No customer reviews yet. Be the first to review after your service!
                  </p>
                </Card>
              ) : (
                <div className="space-y-2.5">
                  {provider.reviews.map((rev) => (
                    <Card key={rev.id} padding="sm" className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[#17152B]">
                          {rev.customerName}
                        </p>
                        <RatingStars value={rev.rating} size="sm" />
                      </div>
                      {rev.comment && (
                        <p className="text-xs text-[#5E5973] leading-relaxed">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                      )}
                      {rev.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {rev.tags.map((t) => (
                            <span
                              key={t}
                              className="text-[10px] font-medium bg-[#F3F1FA] text-[#5B5670] px-2 py-0.5 rounded-full"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </section>

            {/* Sticky / Bottom CTA */}
            <div className="pt-2">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={!isBrowse && selectedDate !== "" && !provider.isAvailableForSelectedSlot}
                onClick={handleBookThisPro}
              >
                {!isBrowse && selectedDate !== "" && !provider.isAvailableForSelectedSlot
                  ? "Unavailable for Selected Slot"
                  : "Book This Professional"}
              </Button>
            </div>
          </>
        )}
      </main>

      <CustomerBottomNav />
    </div>
  );
}

export default function ProviderProfilePage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#77738B]">Loading...</div>}>
      <ProviderProfileContent />
    </Suspense>
  );
}
