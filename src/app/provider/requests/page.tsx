"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, Clock, MapPin } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useAutoRefresh } from "@/lib/use-auto-refresh";
import type { BookingItem } from "@/types";
import { ProviderBottomNav } from "@/components/provider/ProviderBottomNav";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

export default function ProviderRequestsPage() {
  const [requests, setRequests] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function loadRequests(showSpinner = false) {
    if (showSpinner) setLoading(true);
    try {
      const list = await apiClient.listBookings("provider");
      setRequests(list.filter((b) => b.status === "PENDING"));
    } finally {
      if (showSpinner) setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests(true);
  }, []);

  useAutoRefresh(() => loadRequests(false), true, 12000);

  async function handleAction(id: string, action: "ACCEPT" | "DECLINE") {
    setBusyId(id);
    setMessage("");
    try {
      const res = await apiClient.updateBookingStatus(id, action);
      if (action === "ACCEPT") {
        setMessage("Booking accepted! You can now view it in My Jobs.");
      } else if (res.reassignedTo) {
        setMessage(`Request declined and routed to ${res.reassignedTo}.`);
      } else {
        setMessage("Request declined.");
      }
      await loadRequests();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      <header className="px-5 pt-5 pb-4 bg-white border-b border-black/[0.06]">
        <h1 className="font-heading text-xl font-extrabold text-[#111022]">
          New Service Requests
        </h1>
        <p className="text-xs text-[#64617A] mt-0.5">
          Review customer issues and accept jobs that fit your schedule
        </p>
      </header>

      <main className="px-5 py-5 space-y-4 flex-1">
        {message && (
          <div className="rounded-2xl bg-[#E7F7F0] border border-[#16A56A]/25 px-4 py-3 text-xs font-semibold text-[#118253]">
            {message}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : requests.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="w-6 h-6" />}
            title="All requests reviewed"
            description="No pending customer requests at the moment. Keep your status Online on the Dashboard."
            action={
              <LinkButton href="/provider" variant="secondary" fullWidth>
                Back to Dashboard
              </LinkButton>
            }
          />
        ) : (
          requests.map((req) => (
            <Card key={req.id} padding="md" className="space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Badge variant="warning">{req.bookingCode}</Badge>
                  <h2 className="font-heading text-base font-extrabold text-[#17152B] mt-2">
                    {req.problemTitle}
                  </h2>
                  <p className="text-xs text-[#77738B] capitalize">
                    {req.category} · From {req.customerName}
                  </p>
                </div>
                <LinkButton href={`/provider/requests/${req.id}`} variant="ghost" size="sm">
                  View Details
                </LinkButton>
              </div>

              <p className="text-xs text-[#5E5973] bg-[#F8F7FC] p-3 rounded-xl leading-relaxed">
                {req.problemDescription}
              </p>

              {req.imageUrl && (
                <img
                  src={req.imageUrl}
                  alt="Customer problem"
                  className="w-full h-40 object-cover rounded-xl border border-[#ECE9F6]"
                />
              )}

              <div className="flex flex-wrap gap-3 text-xs text-[#5E5973]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#17152B]">
                  <Clock className="w-3.5 h-3.5 text-[#5925DC]" />
                  {req.scheduledDate} · {req.timeSlotLabel}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#5925DC]" />
                  {req.locality}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Button
                  variant="danger"
                  size="lg"
                  loading={busyId === req.id}
                  onClick={() => handleAction(req.id, "DECLINE")}
                >
                  Decline Request
                </Button>
                <Button
                  variant="success"
                  size="lg"
                  loading={busyId === req.id}
                  onClick={() => handleAction(req.id, "ACCEPT")}
                >
                  Accept Request
                </Button>
              </div>
            </Card>
          ))
        )}
      </main>

      <ProviderBottomNav />
    </div>
  );
}
