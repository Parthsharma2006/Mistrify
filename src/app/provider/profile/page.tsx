"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  Clock,
  Edit3,
  LogOut,
  MapPin,
  ShieldCheck,
  Star,
  UserCheck,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { ProviderSummary } from "@/types";
import { ProviderBottomNav } from "@/components/provider/ProviderBottomNav";
import { MasterAvatar } from "@/components/shared/MasterAvatar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { RatingStars } from "@/components/ui/RatingStars";
import { CardSkeleton } from "@/components/ui/Skeleton";

export default function ProviderProfilePage() {
  const [provider, setProvider] = useState<ProviderSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .getProviderMe()
      .then((res) => setProvider(res.provider))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      <header className="px-5 pt-5 pb-4 bg-white border-b border-black/[0.06] flex items-center justify-between">
        <div>
          <h1 className="font-heading text-xl font-extrabold text-[#111022]">
            Master Profile &amp; History
          </h1>
          <p className="text-xs text-[#64617A] mt-0.5">
            Your services, availability, and customer reviews
          </p>
        </div>
        <LinkButton href="/provider/onboarding" variant="secondary" size="sm">
          <Edit3 className="w-3.5 h-3.5" />
          Edit
        </LinkButton>
      </header>

      <main className="px-5 py-5 space-y-4 flex-1">
        {loading ? (
          <CardSkeleton />
        ) : !provider ? (
          <Card>
            <p className="text-sm text-[#77738B]">Profile not set up yet.</p>
          </Card>
        ) : (
          <>
            <Card padding="lg" className="space-y-4">
              <div className="flex items-center gap-4">
                <MasterAvatar
                  name={provider.name}
                  src={provider.avatarUrl}
                  sizeClass="w-16 h-16"
                  textClass="text-xl"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="purple" className="capitalize">
                      {provider.category}
                    </Badge>
                    {provider.isVerified && (
                      <Badge variant="success">
                        <ShieldCheck className="w-3 h-3" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <h2 className="font-heading text-lg font-extrabold text-[#17152B] mt-1">
                    {provider.name}
                  </h2>
                  <p className="text-xs text-[#5E5973]">{provider.specialization}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#F1EEF8] text-center">
                <div className="p-2 rounded-2xl bg-[#F8F7FC]">
                  <p className="text-sm font-extrabold text-[#17152B] inline-flex items-center gap-1 justify-center">
                    <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    {provider.rating !== null ? provider.rating.toFixed(1) : "New"}
                  </p>
                  <p className="text-[10px] text-[#77738B]">Rating</p>
                </div>
                <div className="p-2 rounded-2xl bg-[#F8F7FC]">
                  <p className="text-sm font-extrabold text-[#17152B]">
                    {provider.completedJobs}
                  </p>
                  <p className="text-[10px] text-[#77738B]">Jobs done</p>
                </div>
                <div className="p-2 rounded-2xl bg-[#F8F7FC]">
                  <p className="text-sm font-extrabold text-[#17152B]">
                    {provider.experienceYears} yrs
                  </p>
                  <p className="text-[10px] text-[#77738B]">Experience</p>
                </div>
              </div>
            </Card>

            <Card className="space-y-3">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#5925DC] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-[#17152B]">Service area</p>
                  <p className="text-xs text-[#77738B] mt-0.5">
                    {provider.workingArea}
                    {provider.serviceAddress ? ` · ${provider.serviceAddress}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 pt-2 border-t border-[#F1EEF8]">
                <Clock className="w-4 h-4 text-[#5925DC] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-[#17152B]">Availability</p>
                  <p className="text-xs text-[#77738B] mt-0.5">
                    {provider.workingDays.join(", ")} · {provider.workingHoursStart} –{" "}
                    {provider.workingHoursEnd}
                  </p>
                </div>
              </div>
              {provider.skills.length > 0 && (
                <div className="pt-2 border-t border-[#F1EEF8]">
                  <p className="text-xs font-bold text-[#17152B] mb-2">
                    Skills offered
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {provider.skills.map((s) => (
                      <Badge key={s} variant="neutral">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </Card>

            {/* Customer Reviews */}
            <section className="space-y-2.5">
              <h3 className="font-heading text-sm font-bold text-[#17152B]">
                Customer ratings &amp; reviews ({provider.reviewCount})
              </h3>
              {!provider.reviews || provider.reviews.length === 0 ? (
                <Card>
                  <p className="text-xs text-[#77738B]">
                    No customer reviews yet. Completed jobs rated by customers will appear here.
                  </p>
                </Card>
              ) : (
                provider.reviews.map((rev) => (
                  <Card key={rev.id} padding="sm" className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-[#17152B]">
                        {rev.customerName}
                      </p>
                      <RatingStars value={rev.rating} size="sm" />
                    </div>
                    {rev.comment && (
                      <p className="text-xs text-[#5E5973] leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    )}
                  </Card>
                ))
              )}
            </section>

            <div className="pt-2 space-y-2.5">
              <LinkButton href="/auth/login" variant="secondary" fullWidth>
                <UserCheck className="w-4 h-4" />
                Switch Account / Customer Mode
              </LinkButton>
              <Button
                variant="outline"
                fullWidth
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </Button>
            </div>
          </>
        )}
      </main>

      <ProviderBottomNav />
    </div>
  );
}
