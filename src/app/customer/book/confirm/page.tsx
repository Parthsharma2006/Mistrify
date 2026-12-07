"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Clock,
  Droplets,
  MapPin,
  ShieldCheck,
  Star,
  Zap,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { clearBookingDraft, getBookingDraft } from "@/lib/booking-draft";
import type { BookingDraft, BookingItem, ProviderSummary } from "@/types";
import { PageHeader } from "@/components/shared/PageHeader";
import { MasterAvatar } from "@/components/shared/MasterAvatar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Button, LinkButton } from "@/components/ui/Button";
import { CustomerBottomNav } from "@/components/customer/CustomerBottomNav";

export default function BookingConfirmPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [draft, setDraft] = useState<BookingDraft | null>(null);
  const [provider, setProvider] = useState<ProviderSummary | null>(null);
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(null);

  useEffect(() => {
    const d = getBookingDraft();
    if (!d || !d.providerId || !d.scheduledDate || !d.timeSlot) {
      if (!confirmedBooking) {
        router.replace("/customer");
      }
      return;
    }
    setDraft(d);
    if (d.serviceAddress) setAddress(d.serviceAddress);

    apiClient
      .getProvider(d.providerId, {
        locality: d.locality,
        date: d.scheduledDate,
        timeSlot: d.timeSlot,
      })
      .then(setProvider)
      .catch(() => {});
  }, [router, confirmedBooking]);

  useEffect(() => {
    if (status === "authenticated" && !address) {
      apiClient
        .getCustomerMe()
        .then((res) => {
          if (res.user.address) setAddress(res.user.address);
        })
        .catch(() => {});
    }
  }, [status, address]);

  async function handleDemoCustomerSignIn() {
    setDemoLoading(true);
    setError("");
    await signIn("credentials", {
      email: "customer@mistrify.app",
      password: "mistrify123",
      redirect: false,
    });
    setDemoLoading(false);
  }

  async function handleConfirmBooking() {
    if (!draft || !draft.providerId || !draft.scheduledDate || !draft.timeSlot) return;
    if (address.trim().length < 6) {
      setError("Please enter your complete house/flat address for the visit.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const booking = await apiClient.createBooking({
        category: draft.category,
        problemTitle: draft.problemTitle,
        problemDescription: draft.problemDescription,
        imageUrl: draft.imageUrl || null,
        scheduledDate: draft.scheduledDate,
        timeSlot: draft.timeSlot,
        providerId: draft.providerId,
        locality: draft.locality || "Koramangala",
        serviceAddress: address.trim(),
      });
      clearBookingDraft();
      setConfirmedBooking(booking);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not confirm booking.");
    } finally {
      setSubmitting(false);
    }
  }

  // Confirmation Success View
  if (confirmedBooking) {
    return (
      <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in bg-gradient-to-b from-[#FFFFFF] via-[#F7F7FA] to-[#FFFFFF] px-5 pt-10 pb-8 justify-between">
        <div className="space-y-6 text-center">
          {/* Animated Checkmark */}
          <div className="w-24 h-24 rounded-full bg-[#ECFDF5] border border-[#0E9F6E]/15 flex items-center justify-center mx-auto animate-scale-pop shadow-lg shadow-[#0E9F6E]/15">
            <svg viewBox="0 0 52 52" className="w-12 h-12" fill="none">
              <circle
                cx="26"
                cy="26"
                r="22"
                stroke="#16A56A"
                strokeWidth="3"
                strokeOpacity="0.25"
              />
              <path
                d="M15 27L22.5 34.5L37 19"
                stroke="#16A56A"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-check-draw"
              />
            </svg>
          </div>

          <div className="space-y-1.5">
            <Badge variant="success">Request Sent to Master</Badge>
            <h1 className="font-heading text-2xl font-extrabold text-[#17152B]">
              Booking Confirmed!
            </h1>
            <p className="text-xs text-[#5E5973] max-w-[290px] mx-auto leading-relaxed">
              Your booking request has been placed and sent to{" "}
              <strong className="text-[#17152B]">
                {confirmedBooking.provider?.name ?? "your professional"}
              </strong>
              . You&apos;ll get notified as soon as they accept.
            </p>
          </div>

          <Card padding="lg" className="text-left space-y-3.5">
            <div className="flex items-center justify-between pb-3 border-b border-[#F1EEF8]">
              <span className="text-xs text-[#77738B]">Booking ID</span>
              <span className="font-heading text-sm font-extrabold text-[#5925DC]">
                {confirmedBooking.bookingCode}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#77738B]">Professional</span>
              <span className="font-bold text-[#17152B]">
                {confirmedBooking.provider?.name}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#77738B]">Service</span>
              <span className="font-bold text-[#17152B] capitalize">
                {confirmedBooking.category} · {confirmedBooking.problemTitle}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#77738B]">Scheduled</span>
              <span className="font-bold text-[#17152B]">
                {confirmedBooking.scheduledDate} · {confirmedBooking.timeSlotLabel}
              </span>
            </div>

            <div className="pt-2 border-t border-[#F1EEF8]">
              <p className="text-[11px] text-[#77738B]">Service address</p>
              <p className="text-xs font-medium text-[#17152B] mt-0.5">
                {confirmedBooking.serviceAddress}
              </p>
            </div>
          </Card>
        </div>

        <div className="space-y-2.5 pt-6">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => router.push(`/customer/bookings/${confirmedBooking.id}`)}
          >
            View Booking
          </Button>
          <Button
            variant="ghost"
            size="md"
            fullWidth
            onClick={() => router.push("/customer")}
          >
            Back to Home
          </Button>
        </div>

        <CustomerBottomNav />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      <PageHeader
        title="Review & Confirm"
        subtitle="Step 4 of 4 · Booking summary"
        backHref={
          draft?.providerId
            ? `/customer/book/professionals/${draft.providerId}`
            : "/customer/book/professionals"
        }
        step={4}
        totalSteps={4}
      />

      <main className="px-5 py-5 space-y-4 flex-1">
        {/* Service Summary */}
        {draft && (
          <Card className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#EDE9FE] text-[#5925DC] flex items-center justify-center shrink-0">
                {draft.category === "plumbing" ? (
                  <Droplets className="w-5 h-5" />
                ) : (
                  <Zap className="w-5 h-5" />
                )}
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#77738B] uppercase tracking-wide">
                  {draft.category}
                </p>
                <h2 className="font-heading text-base font-bold text-[#17152B]">
                  {draft.problemTitle}
                </h2>
              </div>
            </div>

            <p className="text-xs text-[#5E5973] bg-[#F8F7FC] p-3 rounded-xl leading-relaxed">
              {draft.problemDescription}
            </p>

            {draft.imageUrl && (
              <img
                src={draft.imageUrl}
                alt="Attached issue photo"
                className="w-full h-32 object-cover rounded-xl border border-[#ECE9F6]"
              />
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
              <div className="p-2.5 rounded-xl bg-[#F8F7FC] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#5925DC] shrink-0" />
                <span className="font-semibold text-[#17152B] truncate">
                  {draft.scheduledDate}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F8F7FC] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#5925DC] shrink-0" />
                <span className="font-semibold text-[#17152B] truncate">
                  {draft.timeSlotLabel}
                </span>
              </div>
            </div>
          </Card>
        )}

        {/* Selected Professional */}
        {provider && (
          <Card className="flex items-center gap-3.5">
            <MasterAvatar
              name={provider.name}
              src={provider.avatarUrl}
              sizeClass="w-14 h-14"
              textClass="text-lg"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-[#17152B] truncate">
                  {provider.name}
                </p>
                {provider.isVerified && (
                  <ShieldCheck className="w-4 h-4 text-[#16A56A] shrink-0" />
                )}
              </div>
              <p className="text-xs text-[#77738B] truncate">
                {provider.specialization}
              </p>
              <div className="flex items-center gap-2.5 mt-1 text-[11px] text-[#5E5973]">
                <span className="inline-flex items-center gap-1 font-bold text-[#17152B]">
                  <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
                  {provider.rating !== null ? provider.rating.toFixed(1) : "New"}
                </span>
                <span>{provider.experienceYears} yrs exp</span>
              </div>
            </div>
          </Card>
        )}

        {/* Customer Address */}
        <Card className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#17152B]">
            <MapPin className="w-4 h-4 text-[#5925DC]" />
            <span>Service address ({draft?.locality || "Koramangala"})</span>
          </div>
          <Input
            placeholder="Flat/House no, Building, Street landmark"
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              if (error) setError("");
            }}
          />
          <p className="text-[11px] text-[#77738B]">
            No upfront online payment required in MVP — settle directly after job completion.
          </p>
        </Card>

        {error && (
          <div className="rounded-2xl bg-[#FEECEC] border border-[#DC4545]/20 px-4 py-3 text-xs font-medium text-[#C63333]">
            {error}
          </div>
        )}

        {/* Auth Gate if Guest */}
        {status !== "authenticated" ? (
          <Card className="bg-[#F4F0FE] border-[#5925DC]/25 space-y-3">
            <div>
              <p className="text-sm font-bold text-[#17152B]">
                Sign in to place your booking
              </p>
              <p className="text-xs text-[#5E5973] mt-0.5">
                Log in or use the demo customer account so you can track status and rate the service.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <LinkButton
                href="/auth/login?callbackUrl=/customer/book/confirm"
                variant="outline"
                fullWidth
                size="sm"
              >
                Log In
              </LinkButton>
              <LinkButton
                href="/auth/register?callbackUrl=/customer/book/confirm"
                variant="secondary"
                fullWidth
                size="sm"
              >
                Register
              </LinkButton>
            </div>
            <Button
              variant="primary"
              fullWidth
              size="md"
              loading={demoLoading}
              onClick={handleDemoCustomerSignIn}
            >
              Quick Sign-In as Demo Customer (Aarav)
            </Button>
          </Card>
        ) : session?.user?.role === "PROVIDER" ? (
          <Card className="bg-[#FEF6E6] border-[#F59E0B]/30 space-y-2">
            <p className="text-xs font-bold text-[#B4690E]">
              You are currently signed in with a Service Provider account ({session.user.name}).
            </p>
            <p className="text-xs text-[#5E5973]">
              Please sign in with a Customer account to create a service booking.
            </p>
            <LinkButton
              href="/auth/login?callbackUrl=/customer/book/confirm"
              variant="outline"
              size="sm"
              fullWidth
            >
              Switch to Customer Account
            </LinkButton>
          </Card>
        ) : (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            loading={submitting}
            onClick={handleConfirmBooking}
          >
            Confirm Booking
          </Button>
        )}
      </main>

      <CustomerBottomNav />
    </div>
  );
}
