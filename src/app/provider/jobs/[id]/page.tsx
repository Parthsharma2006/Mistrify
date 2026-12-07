"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  User,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { BookingItem } from "@/types";
import { PageHeader } from "@/components/shared/PageHeader";
import { ProviderBottomNav } from "@/components/provider/ProviderBottomNav";
import { BookingStatusBadge } from "@/components/customer/BookingStatusBadge";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";

export default function ProviderJobDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [job, setJob] = useState<BookingItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  async function loadJob() {
    setLoading(true);
    try {
      const data = await apiClient.getBooking(params.id);
      setJob(data);
    } catch {
      setJob(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJob();
  }, [params.id]);

  async function handleMarkAsDone() {
    if (!job) return;
    setCompleting(true);
    try {
      await apiClient.updateBookingStatus(job.id, "COMPLETE");
      await loadJob();
      router.refresh();
    } finally {
      setCompleting(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      <PageHeader
        title={job ? `Job ${job.bookingCode}` : "Job Details"}
        backHref="/provider/jobs"
      />

      <main className="px-5 py-5 space-y-4 flex-1">
        {loading ? (
          <CardSkeleton />
        ) : !job ? (
          <Card>
            <p className="text-sm text-[#77738B]">Job not found.</p>
          </Card>
        ) : (
          <>
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#5925DC]">
                  {job.bookingCode}
                </span>
                <BookingStatusBadge status={job.status} />
              </div>
              <h2 className="font-heading text-lg font-extrabold text-[#17152B]">
                {job.problemTitle}
              </h2>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-[#F8F7FC] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#5925DC] shrink-0" />
                  <span className="font-semibold text-[#17152B]">
                    {job.scheduledDate}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#F8F7FC] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#5925DC] shrink-0" />
                  <span className="font-semibold text-[#17152B]">
                    {job.timeSlotLabel}
                  </span>
                </div>
              </div>
            </Card>

            <Card className="space-y-3">
              <p className="text-xs font-bold text-[#17152B]">Issue description</p>
              <p className="text-sm text-[#4A4560] bg-[#F8F7FC] p-3.5 rounded-xl leading-relaxed">
                {job.problemDescription}
              </p>
              {job.imageUrl && (
                <img
                  src={job.imageUrl}
                  alt="Customer problem"
                  className="w-full h-48 object-cover rounded-xl border border-[#ECE9F6]"
                />
              )}
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <User className="w-4 h-4 text-[#5925DC]" />
                  <span className="text-sm font-bold text-[#17152B]">
                    {job.customerName}
                  </span>
                </div>
                {job.customerPhone && (
                  <a
                    href={`tel:${job.customerPhone}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16A56A] bg-[#E7F7F0] px-3 py-1.5 rounded-full"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call
                  </a>
                )}
              </div>
              <div className="flex items-start gap-2.5 pt-2 border-t border-[#F1EEF8]">
                <MapPin className="w-4 h-4 text-[#5925DC] shrink-0 mt-0.5" />
                <p className="text-xs text-[#5E5973] leading-relaxed">
                  {job.serviceAddress}
                </p>
              </div>
            </Card>

            {job.status === "ACCEPTED" && (
              <div className="pt-2">
                <Button
                  variant="success"
                  size="lg"
                  fullWidth
                  loading={completing}
                  onClick={handleMarkAsDone}
                >
                  <CheckCircle2 className="w-5 h-5" />
                  MARK AS DONE
                </Button>
              </div>
            )}

            {job.status === "COMPLETED" && (
              <Card className="bg-[#E7F7F0] border-[#16A56A]/25 text-center space-y-1">
                <p className="text-sm font-bold text-[#118253]">
                  Job Completed!
                </p>
                <p className="text-xs text-[#118253]/85">
                  {job.review
                    ? `Customer rated ${job.review.rating}★ for this visit.`
                    : "The customer has been notified to rate your service."}
                </p>
              </Card>
            )}
          </>
        )}
      </main>

      <ProviderBottomNav />
    </div>
  );
}
