"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock,
  MapPin,
  Power,
  Sparkles,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useAutoRefresh } from "@/lib/use-auto-refresh";
import type { BookingItem, ProviderSummary } from "@/types";
import { ProviderBottomNav } from "@/components/provider/ProviderBottomNav";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

export default function ProviderDashboardPage() {
  const { status } = useSession();
  const router = useRouter();

  const [provider, setProvider] = useState<
    (ProviderSummary & { completion: { percentage: number; missing: string[] } }) | null
  >(null);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState("");

  async function loadDashboard() {
    try {
      const [meRes, bookingsList] = await Promise.all([
        apiClient.getProviderMe(),
        apiClient.listBookings("provider"),
      ]);
      if (!meRes.provider) {
        router.replace("/provider/onboarding");
        return;
      }
      setProvider(meRes.provider);
      setBookings(bookingsList);
    } catch {
      // handled
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/auth/login?callbackUrl=/provider");
      return;
    }
    if (status === "authenticated") {
      loadDashboard();
    }
  }, [status]);

  useAutoRefresh(loadDashboard, status === "authenticated", 12000);

  async function handleToggleOnline() {
    if (!provider || toggling) return;
    setToggling(true);
    const nextOnline = !provider.isOnline;
    try {
      await apiClient.updateProviderMe({ isOnline: nextOnline });
      setProvider({ ...provider, isOnline: nextOnline });
    } finally {
      setToggling(false);
    }
  }

  async function handleQuickAction(bookingId: string, action: "ACCEPT" | "DECLINE") {
    setActionBusyId(bookingId);
    setFeedbackBanner("");
    try {
      const res = await apiClient.updateBookingStatus(bookingId, action);
      if (action === "ACCEPT") {
        setFeedbackBanner("Request accepted! Added to My Jobs.");
      } else if (res.reassignedTo) {
        setFeedbackBanner(
          `Request declined and automatically routed to ${res.reassignedTo}.`
        );
      } else {
        setFeedbackBanner("Request declined.");
      }
      await loadDashboard();
    } finally {
      setActionBusyId(null);
    }
  }

  const newRequests = useMemo(
    () => bookings.filter((b) => b.status === "PENDING"),
    [bookings]
  );
  const acceptedJobs = useMemo(
    () => bookings.filter((b) => b.status === "ACCEPTED"),
    [bookings]
  );
  const completedCount = provider?.completedJobs ?? 0;

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      {/* Top Bar */}
      <header className="px-5 pt-5 pb-4 bg-white border-b border-black/[0.06]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#5925DC]">
              Mistrify Master
            </p>
            <h1 className="font-heading text-[22px] font-extrabold text-[#111022] mt-0.5">
              Hello{provider ? `, ${provider.name.split(" ")[0]}` : ""}
            </h1>
            {provider && (
              <p className="text-xs text-[#64617A] capitalize">
                {provider.category} · {provider.workingArea}
              </p>
            )}
          </div>
          <NotificationBell role="PROVIDER" />
        </div>
      </header>

      <main className="px-5 py-5 space-y-5 flex-1">
        {loading ? (
          <div className="space-y-3">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : provider ? (
          <>
            {/* Signature Online / Offline Availability Command Card */}
            <button
              type="button"
              onClick={handleToggleOnline}
              disabled={toggling}
              className={`w-full p-4.5 rounded-[24px] text-left transition-all flex items-center justify-between gap-3 cursor-pointer shadow-lg ring-1 ring-white/10 ${
                provider.isOnline
                  ? "bg-gradient-to-br from-[#0A2E23] via-[#0E4232] to-[#115E46] text-white shadow-[#0E9F6E]/20"
                  : "bg-gradient-to-br from-[#1C1B29] to-[#2B293D] text-white shadow-black/15"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 backdrop-blur-md border border-white/15 ${
                    provider.isOnline
                      ? "bg-[#12B07A] text-white"
                      : "bg-white/10 text-white/75"
                  }`}
                >
                  <Power className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        provider.isOnline ? "bg-[#34D399]" : "bg-white/40"
                      }`}
                    />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/75">
                      {provider.isOnline ? "Active Duty" : "Standby"}
                    </span>
                  </div>
                  <p className="font-heading text-base font-extrabold text-white mt-0.5">
                    {provider.isOnline ? "You are Online" : "You are Offline"}
                  </p>
                  <p className="text-xs text-white/75 mt-0.5">
                    {provider.isOnline
                      ? "Receiving requests from nearby customers"
                      : "Tap to go online and accept requests"}
                  </p>
                </div>
              </div>
              <div
                className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                  provider.isOnline ? "bg-[#12B07A]" : "bg-white/25"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    provider.isOnline ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </div>
            </button>

            {/* Profile Completion Indicator */}
            {provider.completion && provider.completion.percentage < 100 && (
              <Card className="bg-white border-black/[0.06] space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#111022] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#5925DC]" />
                    Profile {provider.completion.percentage}% complete
                  </p>
                  <Link
                    href="/provider/onboarding"
                    className="text-xs font-bold text-[#5925DC] underline"
                  >
                    Finish setup
                  </Link>
                </div>
                <div className="h-2 rounded-full bg-[#F2F1F6] overflow-hidden">
                  <div
                    className="h-full bg-[#5925DC] rounded-full transition-all"
                    style={{ width: `${provider.completion.percentage}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#64617A]">
                  Add: {provider.completion.missing.slice(0, 3).join(", ")}
                </p>
              </Card>
            )}

            {/* 3 Clear KPI Cards */}
            <div className="grid grid-cols-3 gap-2.5">
              <Link href="/provider/requests" className="block">
                <Card interactive padding="sm" className="text-center h-full">
                  <div className="w-8 h-8 rounded-xl bg-[#FFFBEB] text-[#B45309] flex items-center justify-center mx-auto mb-1.5">
                    <ClipboardList className="w-4 h-4" />
                  </div>
                  <p className="font-heading text-xl font-extrabold text-[#111022] tabular-nums">
                    {newRequests.length}
                  </p>
                  <p className="text-[11px] font-semibold text-[#64617A]">
                    New Requests
                  </p>
                </Card>
              </Link>

              <Link href="/provider/jobs" className="block">
                <Card interactive padding="sm" className="text-center h-full">
                  <div className="w-8 h-8 rounded-xl bg-[#F1EDFD] text-[#5925DC] flex items-center justify-center mx-auto mb-1.5">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <p className="font-heading text-xl font-extrabold text-[#111022] tabular-nums">
                    {acceptedJobs.length}
                  </p>
                  <p className="text-[11px] font-semibold text-[#64617A]">
                    Accepted Jobs
                  </p>
                </Card>
              </Link>

              <Link href="/provider/jobs?tab=completed" className="block">
                <Card interactive padding="sm" className="text-center h-full">
                  <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] text-[#0E9F6E] flex items-center justify-center mx-auto mb-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <p className="font-heading text-xl font-extrabold text-[#111022] tabular-nums">
                    {completedCount}
                  </p>
                  <p className="text-[11px] font-semibold text-[#64617A]">
                    Completed
                  </p>
                </Card>
              </Link>
            </div>

            {feedbackBanner && (
              <div className="rounded-2xl bg-[#E7F7F0] border border-[#16A56A]/25 px-4 py-3 text-xs font-semibold text-[#118253]">
                {feedbackBanner}
              </div>
            )}

            {/* Incoming Requests Section */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-base font-bold text-[#17152B]">
                  New Service Requests
                </h2>
                <Link
                  href="/provider/requests"
                  className="text-xs font-bold text-[#5925DC]"
                >
                  See all ({newRequests.length})
                </Link>
              </div>

              {newRequests.length === 0 ? (
                <EmptyState
                  icon={<ClipboardList className="w-6 h-6" />}
                  title="No pending requests right now"
                  description="When a customer in your locality books a slot, it will appear here for you to accept."
                />
              ) : (
                <div className="space-y-3">
                  {newRequests.map((req) => (
                    <Card key={req.id} padding="md" className="space-y-3.5 border-[#5925DC]/20">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Badge variant="warning">New Request · {req.bookingCode}</Badge>
                          <h3 className="font-heading text-base font-extrabold text-[#17152B] mt-2">
                            {req.problemTitle}
                          </h3>
                        </div>
                        <Link
                          href={`/provider/requests/${req.id}`}
                          className="text-xs font-bold text-[#5925DC] inline-flex items-center gap-1 shrink-0"
                        >
                          Details <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>

                      <p className="text-xs text-[#5E5973] bg-[#F8F7FC] p-3 rounded-xl leading-relaxed">
                        {req.problemDescription}
                      </p>

                      {req.imageUrl && (
                        <img
                          src={req.imageUrl}
                          alt="Customer issue"
                          className="w-full h-36 object-cover rounded-xl border border-[#ECE9F6]"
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
                          size="md"
                          loading={actionBusyId === req.id}
                          onClick={() => handleQuickAction(req.id, "DECLINE")}
                        >
                          Decline Request
                        </Button>
                        <Button
                          variant="success"
                          size="md"
                          loading={actionBusyId === req.id}
                          onClick={() => handleQuickAction(req.id, "ACCEPT")}
                        >
                          Accept Request
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </section>

            {/* Active Accepted Jobs Quick Link */}
            {acceptedJobs.length > 0 && (
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-base font-bold text-[#17152B]">
                    Up Next in My Jobs
                  </h2>
                  <Link
                    href="/provider/jobs"
                    className="text-xs font-bold text-[#5925DC]"
                  >
                    Open My Jobs →
                  </Link>
                </div>
                {acceptedJobs.slice(0, 2).map((job) => (
                  <Link key={job.id} href={`/provider/jobs/${job.id}`} className="block">
                    <Card interactive padding="sm" className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#5925DC]">
                          {job.bookingCode} · {job.customerName}
                        </p>
                        <p className="text-sm font-bold text-[#17152B] truncate">
                          {job.problemTitle}
                        </p>
                        <p className="text-xs text-[#77738B]">
                          {job.scheduledDate} · {job.timeSlotLabel}
                        </p>
                      </div>
                      <Badge variant="purple">Accepted</Badge>
                    </Card>
                  </Link>
                ))}
              </section>
            )}
          </>
        ) : null}
      </main>

      <ProviderBottomNav />
    </div>
  );
}
