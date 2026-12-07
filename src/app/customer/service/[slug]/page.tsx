"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Check, Droplets, Zap } from "lucide-react";
import { getServiceBySlug } from "@/lib/constants";
import { saveBookingDraft } from "@/lib/booking-draft";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { CustomerBottomNav } from "@/components/customer/CustomerBottomNav";

export default function ChooseServicePage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const service = getServiceBySlug(params.slug);

  const [selectedProblem, setSelectedProblem] = useState<string>(
    service?.problems?.[0]?.title ?? ""
  );
  const [customIssueTitle, setCustomIssueTitle] = useState("");
  const [error, setError] = useState("");

  if (!service) {
    return (
      <div className="flex-1 flex flex-col safe-bottom-pad">
        <PageHeader title="Service Unavailable" backHref="/customer" />
        <div className="p-6 text-center space-y-4">
          <p className="text-sm text-[#77738B]">
            This service is not active yet. Please select Plumbing or Electrical.
          </p>
          <Button onClick={() => router.push("/customer")}>Back to Home</Button>
        </div>
        <CustomerBottomNav />
      </div>
    );
  }

  const isOther = selectedProblem.toLowerCase().startsWith("other");

  function handleContinue() {
    if (!selectedProblem) {
      setError("Please select a problem type to continue.");
      return;
    }
    const finalTitle =
      isOther && customIssueTitle.trim()
        ? customIssueTitle.trim()
        : selectedProblem;

    const locality =
      typeof window !== "undefined"
        ? window.localStorage.getItem("mistrify_locality") || "Koramangala"
        : "Koramangala";

    saveBookingDraft({
      category: service!.slug as "plumbing" | "electrical",
      problemTitle: finalTitle,
      locality,
    });
    router.push("/customer/book/describe");
  }

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      <PageHeader
        title={`${service.name} Service`}
        subtitle="Step 1 of 4 · Choose common issue"
        backHref="/customer"
        step={1}
        totalSteps={4}
      />

      <main className="px-5 py-5 space-y-5 flex-1">
        {/* Service Intro Banner */}
        <div className="rounded-[24px] bg-gradient-to-br from-[#171230] via-[#321878] to-[#5925DC] p-4 text-white flex items-center gap-3.5 shadow-[0_14px_30px_-10px_rgba(44,21,105,0.4)] ring-1 ring-white/10">
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            {service.slug === "plumbing" ? (
              <Droplets className="w-6 h-6 text-white" />
            ) : (
              <Zap className="w-6 h-6 text-white" />
            )}
          </div>
          <div>
            <h2 className="font-heading text-base font-bold">{service.name}</h2>
            <p className="text-xs text-white/85 mt-0.5 leading-relaxed">
              {service.shortDesc}
            </p>
          </div>
        </div>

        {/* Common Problems List */}
        <section className="space-y-2.5">
          <h3 className="font-heading text-sm font-bold text-[#17152B]">
            What seems to be the issue?
          </h3>

          <div className="space-y-2.5">
            {(service.problems ?? []).map((prob) => {
              const active = selectedProblem === prob.title;
              return (
                <button
                  key={prob.id}
                  type="button"
                  onClick={() => {
                    setSelectedProblem(prob.title);
                    setError("");
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer ${
                    active
                      ? "bg-[#F4F0FE] border-[#5925DC] shadow-sm"
                      : "bg-white border-[#ECE9F6] hover:border-[#5925DC]/30"
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-bold ${
                        active ? "text-[#4216A8]" : "text-[#17152B]"
                      }`}
                    >
                      {prob.title}
                    </p>
                    <p className="text-xs text-[#77738B] mt-0.5">
                      {prob.subtitle}
                    </p>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      active
                        ? "bg-[#5925DC] text-white"
                        : "border-2 border-[#D7D2EA] bg-white"
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </div>

          {isOther && (
            <div className="pt-2 animate-screen-in">
              <Input
                label="Custom issue title (optional)"
                placeholder={`e.g. ${
                  service.slug === "plumbing"
                    ? "Flush tank overflowing"
                    : "Doorbell wiring fault"
                }`}
                value={customIssueTitle}
                onChange={(e) => setCustomIssueTitle(e.target.value)}
              />
            </div>
          )}

          {error && <p className="text-xs font-medium text-[#DC4545]">{error}</p>}
        </section>

        <div className="pt-2">
          <Button variant="primary" size="lg" fullWidth onClick={handleContinue}>
            Continue
          </Button>
        </div>
      </main>

      <CustomerBottomNav />
    </div>
  );
}
