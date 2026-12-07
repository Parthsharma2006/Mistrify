"use client";

import React from "react";
import { useSession } from "next-auth/react";
import { Briefcase, Lock } from "lucide-react";
import { MistrifyLogo } from "@/components/shared/MistrifyLogo";
import { LinkButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function ProviderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex-1 flex items-center justify-center p-6 text-sm text-[#77738B]">
        Loading Mistrify Master...
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <main className="flex-1 flex flex-col items-center justify-center px-5 py-10 space-y-5 text-center">
        <MistrifyLogo size="md" />
        <Card padding="lg" className="w-full space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EDE9FE] text-[#5925DC] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="font-heading text-lg font-extrabold text-[#17152B]">
              Provider Sign-In Required
            </h1>
            <p className="text-xs text-[#77738B] leading-relaxed">
              Sign in with your plumber or electrician account to manage requests and jobs.
            </p>
          </div>
          <LinkButton href="/auth/login?callbackUrl=/provider" variant="primary" fullWidth>
            Sign In to Mistrify Master
          </LinkButton>
          <LinkButton href="/auth/register?role=PROVIDER" variant="outline" fullWidth>
            Register as a Master
          </LinkButton>
        </Card>
      </main>
    );
  }

  if (session?.user?.role !== "PROVIDER") {
    return (
      <main className="flex-1 flex flex-col items-center justify-center px-5 py-10 space-y-5 text-center">
        <MistrifyLogo size="md" />
        <Card padding="lg" className="w-full space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FEF6E6] text-[#D97706] flex items-center justify-center mx-auto">
            <Briefcase className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="font-heading text-lg font-extrabold text-[#17152B]">
              Service Provider Area
            </h1>
            <p className="text-xs text-[#77738B] leading-relaxed">
              You are signed in as a Customer ({session?.user?.name}). Switch to a Service Provider account to access the Master dashboard.
            </p>
          </div>
          <LinkButton href="/auth/login?callbackUrl=/provider" variant="primary" fullWidth>
            Switch to Provider Account
          </LinkButton>
          <LinkButton href="/customer" variant="outline" fullWidth>
            Back to Customer Home
          </LinkButton>
        </Card>
      </main>
    );
  }

  return <>{children}</>;
}
