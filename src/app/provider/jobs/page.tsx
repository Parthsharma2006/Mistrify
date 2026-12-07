"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Briefcase, CheckCircle2, Clock, MapPin } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useAutoRefresh } from "@/lib/use-auto-refresh";
import type { BookingItem } from "@/types";
import { ProviderBottomNav } from "@/components/provider/ProviderBottomNav";
import { BookingStatusBadge } from "@/components/customer/BookingStatusBadge";
import { Card } from "@/components/ui/Card";
import { Button, LinkButton } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

function ProviderJobsContent() {
  const searchParams = useSearchParams();
  const initialTab =
    searchParams.get("tab") === "completed" ? "COMPLETED" : "ACCEPTED";

  const [tab, setTab] = useState<"ACCEPTED" | "COMPLETED">(initialTab);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState("");

  async function loadJobs(showSpinner = false) {
    if (showSpinner) setLoading(true);
    try {
      const list = await apiClient.listBookings("provider");
      setBookings(list);
    } finally {
      if (showSpinner) setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs(true);
  }, []);

  useAutoRefresh(() => loadJobs(false), true, 12000);

  async function handleMarkDone(id: string) {
    setBusyId(id);
    setBanner("");
    try {
      await apiClient.updateBookingStatus(id, "COMPLETE");
      setBanner(
        "Job marked as done! The customer has been notified to rate your service."
      );
      await loadJobs();
    } finally {
      setBusyId(null);
    }
  }

  const list = useMemo(() => {
    return bookings.filter((b) => b.status === tab);
  }, [bookings, tab]);

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      <header className="px-5 pt-5 pb-3.5 bg-white border-b border-black/[0.06]">
        <h1 className="font-heading text-xl font-extrabold text-[#111022]">
          My Jobs
        </h1>
        <p className="text-xs text-[#64617A] mt-0.5">
          Manage your accepted appointments and mark completed work
        </p>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-[#F2F1F6] mt-4">
          <button
            type="button"
            onClick={() => setTab("ACCEPTED")}
            className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              tab === "ACCEPTED"
                ? "bg-white text-[#111022] shadow-sm"
                : "text-[#64617A]"
            }`}
          >
            Accepted Jobs
          </button>
          <button
            type="button"
            onClick={() => setTab("COMPLETED")}
            className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              tab === "COMPLETED"
                ? "bg-white text-[#111022] shadow-sm"
                : "text-[#64617A]"
            }`}
          >
            Completed History
          </button>
        </div>
      </header>

      <main className="px-5 py-5 space-y-4 flex-1">
        {banner && (
          <div className="rounded-2xl bg-[#E7F7F0] border border-[#16A56A]/25 px-4 py-3 text-xs font-semibold text-[#118253]">
            {banner}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : list.length === 0 ? (
          <EmptyState
            icon={<Briefcase className="w-6 h-6" />}
            title={
              tab === "ACCEPTED"
                ? "No accepted jobs right now"
                : "No completed jobs yet"
            }
            description={
              tab === "ACCEPTED"
                ? "Accept incoming customer requests to see your active jobs here."
                : "Jobs you mark as done will appear here."
            }
            action={
              tab === "ACCEPTED" ? (
                <LinkButton href="/provider/requests" variant="primary" fullWidth>
                  View New Requests
                </LinkButton>
              ) : undefined
            }
          />
        ) : (
          list.map((job) => (
            <Card key={job.id} padding="md" className="space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-[#5925DC]">
                    {job.bookingCode}
                  </span>
                  <h2 className="font-heading text-base font-extrabold text-[#17152B] mt-0.5">
                    {job.problemTitle}
                  </h2>
                  <p className="text-xs text-[#77738B]">
                    Customer: <strong className="text-[#17152B]">{job.customerName}</strong>
                  </p>
                </div>
                <BookingStatusBadge status={job.status} />
              </div>

              <div className="space-y-1.5 text-xs text-[#5E5973] bg-[#F8F7FC] p-3 rounded-xl">
                <p className="inline-flex items-center gap-1.5 font-semibold text-[#17152B]">
                  <Clock className="w-3.5 h-3.5 text-[#5925DC]" />
                  {job.scheduledDate} · {job.timeSlotLabel}
                </p>
                <p className="flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#5925DC] shrink-0 mt-0.5" />
                  <span>{job.serviceAddress}</span>
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <LinkButton href={`/provider/jobs/${job.id}`} variant="outline" size="md" fullWidth>
                  View Full Details
                </LinkButton>
                {job.status === "ACCEPTED" && (
                  <Button
                    variant="success"
                    size="lg"
                    fullWidth
                    loading={busyId === job.id}
                    onClick={() => handleMarkDone(job.id)}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    MARK AS DONE
                  </Button>
                )}
              </div>
            </Card>
          ))
        )}
      </main>

      <ProviderBottomNav />
    </div>
  );
}

export default function ProviderJobsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#77738B]">Loading...</div>}>
      <ProviderJobsContent />
    </Suspense>
  );
}
