"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Calendar, Clock, MapPin, Phone, User } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { BookingItem } from "@/types";
import { PageHeader } from "@/components/shared/PageHeader";
import { ProviderBottomNav } from "@/components/provider/ProviderBottomNav";
import { BookingStatusBadge } from "@/components/customer/BookingStatusBadge";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";

export default function ProviderRequestDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [booking, setBooking] = useState<BookingItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiClient
      .getBooking(params.id)
      .then(setBooking)
      .catch(() => setBooking(null))
      .finally(() => setLoading(false));
  }, [params.id]);

  async function handleAction(action: "ACCEPT" | "DECLINE") {
    if (!booking) return;
    setBusy(true);
    try {
      await apiClient.updateBookingStatus(booking.id, action);
      if (action === "ACCEPT") {
        router.push(`/provider/jobs/${booking.id}`);
      } else {
        router.push("/provider/requests");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      <PageHeader
        title={booking ? `Request ${booking.bookingCode}` : "Request Details"}
        backHref="/provider/requests"
      />

      <main className="px-5 py-5 space-y-4 flex-1">
        {loading ? (
          <CardSkeleton />
        ) : !booking ? (
          <Card>
            <p className="text-sm text-[#77738B]">Request not found.</p>
          </Card>
        ) : (
          <>
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#5925DC]">
                  Booking ID: {booking.bookingCode}
                </span>
                <BookingStatusBadge status={booking.status} />
              </div>

              <div>
                <h2 className="font-heading text-lg font-extrabold text-[#17152B]">
                  {booking.problemTitle}
                </h2>
                <p className="text-xs text-[#77738B] capitalize">
                  {booking.category} service
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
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

            <Card className="space-y-3">
              <p className="text-xs font-bold text-[#17152B]">
                Customer&apos;s issue
              </p>
              <p className="text-sm text-[#4A4560] leading-relaxed bg-[#F8F7FC] p-3.5 rounded-xl">
                {booking.problemDescription}
              </p>
              {booking.imageUrl && (
                <img
                  src={booking.imageUrl}
                  alt="Customer problem"
                  className="w-full h-52 object-cover rounded-2xl border border-[#ECE9F6]"
                />
              )}
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-[#5925DC]" />
                <span className="text-sm font-bold text-[#17152B]">
                  {booking.customerName}
                </span>
              </div>
              {booking.customerPhone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#5925DC]" />
                  <span className="text-xs text-[#5E5973]">
                    {booking.customerPhone}
                  </span>
                </div>
              )}
              <div className="flex items-start gap-2.5 pt-2 border-t border-[#F1EEF8]">
                <MapPin className="w-4 h-4 text-[#5925DC] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-[#17152B]">
                    Customer&apos;s service address ({booking.locality})
                  </p>
                  <p className="text-xs text-[#5E5973] mt-0.5 leading-relaxed">
                    {booking.serviceAddress}
                  </p>
                </div>
              </div>
            </Card>

            {booking.status === "PENDING" && (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button
                  variant="danger"
                  size="lg"
                  loading={busy}
                  onClick={() => handleAction("DECLINE")}
                >
                  Decline Request
                </Button>
                <Button
                  variant="success"
                  size="lg"
                  loading={busy}
                  onClick={() => handleAction("ACCEPT")}
                >
                  Accept Request
                </Button>
              </div>
            )}
          </>
        )}
      </main>

      <ProviderBottomNav />
    </div>
  );
}
