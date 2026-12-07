"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { REVIEW_TAGS } from "@/lib/constants";
import { useAutoRefresh } from "@/lib/use-auto-refresh";
import type { BookingItem } from "@/types";
import { PageHeader } from "@/components/shared/PageHeader";
import { MasterAvatar } from "@/components/shared/MasterAvatar";
import { BookingStatusBadge } from "@/components/customer/BookingStatusBadge";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TextArea } from "@/components/ui/Input";
import { RatingStars } from "@/components/ui/RatingStars";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { CustomerBottomNav } from "@/components/customer/CustomerBottomNav";

export default function BookingDetailPage() {
  const params = useParams<{ id: string }>();
  const [booking, setBooking] = useState<BookingItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  // Screen 10: Rating state
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState(false);

  async function loadBooking(showSpinner = true) {
    if (showSpinner) setLoading(true);
    try {
      const data = await apiClient.getBooking(params.id);
      setBooking(data);
    } catch {
      if (showSpinner) setBooking(null);
    } finally {
      if (showSpinner) setLoading(false);
    }
  }

  useEffect(() => {
    loadBooking(true);
  }, [params.id]);

  useAutoRefresh(() => loadBooking(false), true, 12000);

  async function handleCancel() {
    if (!booking) return;
    setCancelling(true);
    try {
      await apiClient.updateBookingStatus(booking.id, "CANCEL");
      await loadBooking();
    } finally {
      setCancelling(false);
    }
  }

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!booking) return;
    setReviewError("");
    setSubmittingReview(true);
    try {
      await apiClient.submitReview({
        bookingId: booking.id,
        rating,
        comment,
        tags: selectedTags,
      });
      setReviewSuccess(true);
      await loadBooking();
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : "Could not submit review.");
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      <PageHeader
        title={booking ? `Booking ${booking.bookingCode}` : "Booking Details"}
        backHref="/customer/bookings"
      />

      <main className="px-5 py-5 space-y-4 flex-1">
        {loading ? (
          <div className="space-y-3">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : !booking ? (
          <Card>
            <p className="text-sm text-[#77738B]">Booking not found or access denied.</p>
          </Card>
        ) : (
          <>
            {/* Status Overview */}
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#5925DC]">
                  {booking.bookingCode}
                </span>
                <BookingStatusBadge status={booking.status} />
              </div>

              <div>
                <h2 className="font-heading text-lg font-extrabold text-[#17152B]">
                  {booking.problemTitle}
                </h2>
                <p className="text-xs text-[#77738B] capitalize mt-0.5">
                  {booking.category} service
                </p>
              </div>

              {booking.reassignedFromProviderName && (
                <div className="rounded-xl bg-[#F4F0FE] border border-[#5925DC]/20 px-3 py-2 text-xs text-[#4216A8]">
                  Reassigned to {booking.provider?.name} after{" "}
                  {booking.reassignedFromProviderName} was unavailable.
                </div>
              )}

              {booking.statusNote && !booking.reassignedFromProviderName && (
                <div className="rounded-xl bg-[#F8F7FC] border border-[#ECE9F6] px-3 py-2 text-xs text-[#5E5973]">
                  {booking.statusNote}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                <div className="p-2.5 rounded-xl bg-[#F8F7FC] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#5925DC] shrink-0" />
                  <span className="font-semibold text-[#17152B]">
                    {booking.scheduledDate}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#F8F7FC] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#5925DC] shrink-0" />
                  <span className="font-semibold text-[#17152B]">
                    {booking.timeSlotLabel}
                  </span>
                </div>
              </div>
            </Card>

            {/* Provider Card */}
            {booking.provider && (
              <Card className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <MasterAvatar
                    name={booking.provider.name}
                    src={booking.provider.avatarUrl}
                    sizeClass="w-12 h-12"
                    textClass="text-base"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-bold text-[#17152B] truncate">
                        {booking.provider.name}
                      </p>
                      {booking.provider.isVerified && (
                        <ShieldCheck className="w-4 h-4 text-[#16A56A] shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-[#77738B] truncate">
                      {booking.provider.specialization}
                    </p>
                  </div>
                </div>
                {booking.provider.phone && booking.status === "ACCEPTED" && (
                  <a
                    href={`tel:${booking.provider.phone}`}
                    className="w-10 h-10 rounded-full bg-[#E7F7F0] text-[#16A56A] flex items-center justify-center shrink-0"
                    aria-label="Call professional"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                )}
              </Card>
            )}

            {/* Issue & Address */}
            <Card className="space-y-3">
              <div>
                <p className="text-xs font-bold text-[#17152B] mb-1">
                  Problem description
                </p>
                <p className="text-xs text-[#5E5973] leading-relaxed">
                  {booking.problemDescription}
                </p>
              </div>
              {booking.imageUrl && (
                <img
                  src={booking.imageUrl}
                  alt="Issue photo"
                  className="w-full h-44 object-cover rounded-xl border border-[#ECE9F6]"
                />
              )}
              <div className="pt-2 border-t border-[#F1EEF8] flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#5925DC] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-[#17152B]">
                    Service address
                  </p>
                  <p className="text-xs text-[#77738B] mt-0.5">
                    {booking.serviceAddress}
                  </p>
                </div>
              </div>
            </Card>

            {/* Cancel option for PENDING or ACCEPTED */}
            {["PENDING", "ACCEPTED"].includes(booking.status) && (
              <Button
                variant="danger"
                size="md"
                fullWidth
                loading={cancelling}
                onClick={handleCancel}
              >
                Cancel Booking
              </Button>
            )}

            {/* SCREEN 10: Rate the Service (ONLY when status is COMPLETED) */}
            {booking.status === "COMPLETED" && (
              <section id="rate">
                {booking.review ? (
                  <Card className="bg-[#F4F0FE] border-[#5925DC]/20 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-[#4216A8] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#16A56A]" />
                        Your Review Submitted
                      </p>
                      <RatingStars value={booking.review.rating} size="sm" />
                    </div>
                    {booking.review.comment && (
                      <p className="text-xs text-[#17152B] leading-relaxed">
                        &ldquo;{booking.review.comment}&rdquo;
                      </p>
                    )}
                    {booking.review.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {booking.review.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] font-semibold bg-white text-[#5925DC] px-2.5 py-1 rounded-full border border-[#5925DC]/15"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </Card>
                ) : (
                  <Card padding="lg" className="space-y-4 border-[#5925DC]/25">
                    <div className="text-center space-y-1">
                      <div className="w-10 h-10 rounded-2xl bg-[#FEF6E6] text-[#F59E0B] flex items-center justify-center mx-auto mb-1">
                        <Star className="w-5 h-5 fill-[#F59E0B]" />
                      </div>
                      <h3 className="font-heading text-base font-extrabold text-[#17152B]">
                        Rate the service
                      </h3>
                      <p className="text-xs text-[#77738B]">
                        How was your experience with{" "}
                        {booking.provider?.name ?? "the professional"}?
                      </p>
                    </div>

                    <form onSubmit={handleSubmitReview} className="space-y-4">
                      <div className="flex justify-center">
                        <RatingStars value={rating} onChange={setRating} size="lg" />
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-[#17152B]">
                          What stood out? (optional)
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {REVIEW_TAGS.map((tag) => {
                            const active = selectedTags.includes(tag);
                            return (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => toggleTag(tag)}
                                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                                  active
                                    ? "bg-[#5925DC] border-[#5925DC] text-white"
                                    : "bg-[#F8F7FC] border-[#E3DFF1] text-[#5E5973]"
                                }`}
                              >
                                {tag}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <TextArea
                        label="Written feedback"
                        rows={3}
                        placeholder="Share how the work went..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                      />

                      {reviewError && (
                        <p className="text-xs font-medium text-[#DC4545]">
                          {reviewError}
                        </p>
                      )}
                      {reviewSuccess && (
                        <p className="text-xs font-medium text-[#16A56A]">
                          Thank you! Your review has been published.
                        </p>
                      )}

                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        fullWidth
                        loading={submittingReview}
                      >
                        Submit Review
                      </Button>
                    </form>
                  </Card>
                )}
              </section>
            )}
          </>
        )}
      </main>

      <CustomerBottomNav />
    </div>
  );
}
