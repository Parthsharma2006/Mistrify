"use client";

import React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight, CalendarClock, CheckCircle2, ShieldCheck, Wrench } from "lucide-react";
import { MistrifyLogo } from "@/components/shared/MistrifyLogo";
import { HeroIllustration } from "@/components/shared/HeroIllustration";
import { LinkButton } from "@/components/ui/Button";

export default function WelcomePage() {
  const { data: session } = useSession();
  const isLoggedIn = Boolean(session?.user);
  const dashboardHref =
    session?.user?.role === "PROVIDER" ? "/provider" : "/customer";

  return (
    <main className="flex-1 flex flex-col justify-between px-5 pt-6 pb-8 animate-screen-in bg-gradient-to-b from-[#FFFFFF] via-[#F7F7FA] to-[#FFFFFF]">
      {/* Top Brand Bar */}
      <div className="flex items-center justify-between">
        <MistrifyLogo size="md" showTagline />
        {isLoggedIn ? (
          <Link
            href={dashboardHref}
            className="text-xs font-bold text-[#111022] bg-white border border-black/[0.08] px-3.5 py-2 rounded-full shadow-card hover:border-[#5925DC]/35 transition-colors"
          >
            Dashboard →
          </Link>
        ) : (
          <Link
            href="/auth/login"
            className="text-xs font-bold text-[#111022] bg-white border border-black/[0.08] px-3.5 py-2 rounded-full shadow-card hover:border-[#5925DC]/35 transition-colors"
          >
            Log In
          </Link>
        )}
      </div>

      {/* Hero Visual & Editorial Copy */}
      <div className="my-5 space-y-6">
        <HeroIllustration />

        <div className="space-y-2.5 text-center px-1">
          <h1 className="font-heading text-[28px] leading-[1.15] font-extrabold text-[#111022]">
            Trusted local plumbers &amp; electricians,{" "}
            <span className="bg-gradient-to-r from-[#5925DC] to-[#7C4DFF] bg-clip-text text-transparent">
              booked in minutes.
            </span>
          </h1>
          <p className="text-[13px] text-[#64617A] leading-relaxed max-w-[330px] mx-auto">
            Describe the issue, choose a real-time slot, and book skilled neighbourhood Masters directly.
          </p>
        </div>

        {/* Refined 3-step horizontal rail */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-white rounded-2xl border border-black/[0.06] p-3 text-center shadow-card">
            <div className="w-8 h-8 rounded-xl bg-[#F4F3F8] text-[#111022] flex items-center justify-center mx-auto mb-1.5">
              <Wrench className="w-4 h-4" />
            </div>
            <p className="text-[11px] font-bold text-[#111022]">1. Share Issue</p>
            <p className="text-[10px] text-[#64617A] mt-0.5 leading-tight">
              Pick service &amp; photo
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-black/[0.06] p-3 text-center shadow-card">
            <div className="w-8 h-8 rounded-xl bg-[#F1EDFD] text-[#5925DC] flex items-center justify-center mx-auto mb-1.5">
              <CalendarClock className="w-4 h-4" />
            </div>
            <p className="text-[11px] font-bold text-[#111022]">2. Choose Slot</p>
            <p className="text-[10px] text-[#64617A] mt-0.5 leading-tight">
              Real Master availability
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-black/[0.06] p-3 text-center shadow-card">
            <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] text-[#0E9F6E] flex items-center justify-center mx-auto mb-1.5">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <p className="text-[11px] font-bold text-[#111022]">3. Get It Done</p>
            <p className="text-[10px] text-[#64617A] mt-0.5 leading-tight">
              Track &amp; rate job
            </p>
          </div>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="space-y-3">
        <LinkButton
          href={isLoggedIn ? dashboardHref : "/customer"}
          variant="primary"
          size="lg"
          fullWidth
        >
          Get Started
          <ArrowRight className="w-4 h-4" />
        </LinkButton>

        <div className="grid grid-cols-2 gap-2.5">
          <LinkButton href="/auth/login" variant="outline" size="md" fullWidth>
            Log In
          </LinkButton>
          <LinkButton href="/auth/register" variant="secondary" size="md" fullWidth>
            Create Account
          </LinkButton>
        </div>

        <Link
          href="/auth/register?role=PROVIDER"
          className="flex items-center justify-center gap-1.5 pt-2 text-xs font-semibold text-[#64617A] hover:text-[#5925DC] transition-colors"
        >
          <ShieldCheck className="w-4 h-4 text-[#5925DC]" />
          Are you a Plumber or Electrician?{" "}
          <span className="text-[#5925DC] font-bold">Join as a Master</span>
        </Link>
      </div>
    </main>
  );
}
