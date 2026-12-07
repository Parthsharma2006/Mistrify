"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { CalendarCheck2, Clock, Droplets, Star, Zap } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useAutoRefresh } from "@/lib/use-auto-refresh";
import type { BookingItem } from "@/types";
import { CustomerBottomNav } from "@/components/customer/CustomerBottomNav";
import { BookingStatusBadge } from "@/components/customer/BookingStatusBadge";
import { Card } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

type BookingTab = "UPCOMING" | "COMPLETED" | "CANCELLED";

export default function MyBookingsPage() {
  const { status } = useSession();
  const [tab, setTab] = useState<BookingTab>("UPCOMING");
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadBookings(showSpinner = false) {
    if (showSpinner) setLoading(true);
    try {
      const list = await apiClient.listBookings("customer");
      setBookings(list);
    } catch {
      // handled
    } finally {
      if (showSpinner) setLoading(false);
    }
  }

  useEffect(() => {
    if (status === "unauthenticated") {
      setLoading(false);
      return;
    }
    if (status === "authenticated") {
      loadBookings(true);
    }
  }, [status]);

  useAutoRefresh(() => loadBookings(false), status === "authenticated", 12000);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (tab === "UPCOMING") return ["PENDING", "ACCEPTED"].includes(b.status);
      if (tab === "COMPLETED") return b.status === "COMPLETED";
      return ["CANCELLED", "DECLINED"].includes(b.status);
    });
  }, [bookings, tab]);

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      <header className="px-5 pt-5 pb-3.5 bg-white border-b border-black/[0.06]">
        <h1 className="font-heading text-xl font-extrabold text-[#111022]">
          My Bookings
        </h1>
        <p className="text-xs text-[#64617A] mt-0.5">
          Track live service status and rate completed jobs
        </p>

        <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#F2F1F6] mt-4">
          {(["UPCOMING", "COMPLETED", "CANCELLED"] as BookingTab[]).map((t) => {
            const active = tab === t;
            const label =
              t === "UPCOMING"
                ? "Upcoming"
                : t === "COMPLETED"
                ? "Completed"
                : "Cancelled";
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-white text-[#111022] shadow-sm"
                    : "text-[#64617A]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="px-5 py-4 space-y-3 flex-1">
        {status === "unauthenticated" ? (
          <EmptyState
            icon={<CalendarCheck2 className="w-6 h-6" />}
            title="Sign in to view bookings"
            description="Log in with your customer account to track upcoming visits and leave reviews."
            action={
              <LinkButton
                href="/auth/login?callbackUrl=/customer/bookings"
                variant="primary"
                fullWidth
              >
                Log In
              </LinkButton>
            }
          />
        ) : loading ? (
          <div className="space-y-3">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<CalendarCheck2 className="w-6 h-6" />}
            title={`No ${tab.toLowerCase()} bookings`}
            description={
              tab === "UPCOMING"
                ? "Need a plumber or electrician? Book a local professional in a few taps."
                : "Bookings in this category will appear here."
            }
            action={
              tab === "UPCOMING" ? (
                <LinkButton href="/customer" variant="primary" fullWidth>
                  Book a Service
                </LinkButton>
              ) : undefined
            }
          />
        ) : (
          filtered.map((b) => (
            <Card key={b.id} padding="md" className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#5925DC] flex items-center justify-center shrink-0">
                    {b.category === "plumbing" ? (
                      <Droplets className="w-5 h-5" />
                    ) : (
                      <Zap className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-[#5925DC]">
                      {b.bookingCode}
                    </p>
                    <h3 className="font-heading text-sm font-bold text-[#17152B] truncate">
                      {b.problemTitle}
                    </h3>
                  </div>
                </div>
                <BookingStatusBadge status={b.status} />
              </div>

              <div className="flex items-center justify-between text-xs text-[#5E5973] bg-[#F8F7FC] px-3 py-2.5 rounded-xl">
                <span className="font-semibold text-[#17152B] truncate">
                  {b.provider?.name ?? "Assigning Master"}
                </span>
                <span className="inline-flex items-center gap-1 shrink-0">
                  <Clock className="w-3.5 h-3.5 text-[#5925DC]" />
                  {b.scheduledDate} · {b.timeSlotLabel}
                </span>
              </div>

              <div className="flex gap-2">
                <LinkButton
                  href={`/customer/bookings/${b.id}`}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  View Details
                </LinkButton>
                {b.status === "COMPLETED" && !b.review && (
                  <LinkButton
                    href={`/customer/bookings/${b.id}#rate`}
                    variant="primary"
                    size="sm"
                    className="flex-1"
                  >
                    <Star className="w-3.5 h-3.5" />
                    Rate Service
                  </LinkButton>
                )}
              </div>
            </Card>
          ))
        )}
      </main>

      <CustomerBottomNav />
    </div>
  );
}
