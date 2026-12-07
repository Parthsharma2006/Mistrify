"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  Clock,
  Droplets,
  Hammer,
  HeadphonesIcon,
  HelpCircle,
  MapPin,
  Paintbrush,
  Search,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";
import {
  ACTIVE_SERVICES,
  COMING_SOON_SERVICES,
  POPULAR_SERVICE_TASKS,
} from "@/lib/constants";
import { apiClient } from "@/lib/api-client";
import { saveBookingDraft } from "@/lib/booking-draft";
import type { BookingItem } from "@/types";
import { CustomerBottomNav } from "@/components/customer/CustomerBottomNav";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { LocalityPickerSheet } from "@/components/shared/LocalityPickerSheet";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { BookingStatusBadge } from "@/components/customer/BookingStatusBadge";

export default function CustomerHomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [locality, setLocality] = useState("Koramangala");
  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [comingSoonModal, setComingSoonModal] = useState<string | null>(null);
  const [supportSheetOpen, setSupportSheetOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [recentBookings, setRecentBookings] = useState<BookingItem[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [greeting, setGreeting] = useState("Welcome");

  useEffect(() => {
    const savedLoc = window.localStorage.getItem("mistrify_locality");
    if (savedLoc) setLocality(savedLoc);

    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good morning");
    else if (hour < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");
  }, []);

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      if (session.user.locality) {
        setLocality(session.user.locality);
        window.localStorage.setItem("mistrify_locality", session.user.locality);
      }
      setLoadingBookings(true);
      apiClient
        .listBookings("customer")
        .then((list) => setRecentBookings(list.slice(0, 3)))
        .catch(() => {})
        .finally(() => setLoadingBookings(false));
    }
  }, [status, session]);

  async function handleSelectLocality(locName: string) {
    setLocality(locName);
    window.localStorage.setItem("mistrify_locality", locName);
    setLocationSheetOpen(false);
    if (status === "authenticated") {
      await apiClient.updateCustomerMe({ locality: locName }).catch(() => {});
    }
  }

  const firstName = session?.user?.name?.split(" ")[0];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ category: string; categoryName: string; title: string; subtitle: string }> = [];
    for (const svc of ACTIVE_SERVICES) {
      for (const prob of svc.problems ?? []) {
        if (
          prob.title.toLowerCase().includes(q) ||
          prob.subtitle.toLowerCase().includes(q) ||
          svc.name.toLowerCase().includes(q)
        ) {
          results.push({
            category: svc.slug,
            categoryName: svc.name,
            title: prob.title,
            subtitle: prob.subtitle,
          });
        }
      }
    }
    return results.slice(0, 5);
  }, [searchQuery]);

  function startQuickTask(category: "plumbing" | "electrical", problemTitle: string) {
    saveBookingDraft({
      category,
      problemTitle,
      locality,
    });
    router.push("/customer/book/describe");
  }

  function comingSoonIcon(slug: string) {
    switch (slug) {
      case "carpentry":
        return <Hammer className="w-4 h-4" />;
      case "painting":
        return <Paintbrush className="w-4 h-4" />;
      case "cleaning":
        return <Sparkles className="w-4 h-4" />;
      default:
        return <Wrench className="w-4 h-4" />;
    }
  }

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      {/* Crisp Porcelain Top Header */}
      <header className="px-5 pt-5 pb-5 bg-white border-b border-black/[0.05]">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => setLocationSheetOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111022] bg-[#F4F3F8] border border-black/[0.06] px-3 py-1.5 rounded-full active:scale-95 transition-transform cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#5925DC] shrink-0" />
              <span className="truncate max-w-[160px]">{locality}</span>
              <ChevronDown className="w-3.5 h-3.5 shrink-0 text-[#64617A]" />
            </button>
            <h1 className="font-heading text-[22px] font-extrabold text-[#111022] mt-2.5 truncate">
              {greeting}
              {firstName ? `, ${firstName}` : ""}
            </h1>
            <p className="text-xs text-[#64617A] mt-0.5">
              Verified local help for everyday home repairs
            </p>
          </div>
          <NotificationBell role="CUSTOMER" />
        </div>

        {/* Elevated Search Input */}
        <div className="relative mt-4">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#7B7890] absolute left-4 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="What service do you need today?"
              className="w-full rounded-2xl bg-[#F7F7FA] border border-black/[0.07] pl-11 pr-4 py-3.5 text-sm text-[#111022] placeholder:text-[#8E8B9E] focus:bg-white focus:outline-none focus:border-[#5925DC] focus:ring-3 focus:ring-[#5925DC]/12 transition-all"
            />
          </div>

          {searchResults.length > 0 && (
            <div className="absolute left-0 right-0 top-[54px] z-30 bg-white rounded-2xl border border-black/[0.08] shadow-xl p-2 space-y-1">
              {searchResults.map((item) => (
                <button
                  key={`${item.category}-${item.title}`}
                  type="button"
                  onClick={() =>
                    startQuickTask(
                      item.category as "plumbing" | "electrical",
                      item.title
                    )
                  }
                  className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#F7F7FA] flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#111022] truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[#64617A] truncate">
                      {item.categoryName} · {item.subtitle}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#5925DC] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="px-5 space-y-7 pt-5">
        {/* Primary Active Services */}
        <section>
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <h2 className="font-heading text-base font-bold text-[#111022]">
              What do you need help with?
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0B7A54] bg-[#ECFDF5] border border-[#0E9F6E]/15 px-2.5 py-0.5 rounded-full shrink-0 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0E9F6E]" />
              Active Now
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {/* Plumbing Signature Dark Card */}
            <Link
              href="/customer/service/plumbing"
              className="group relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#171230] via-[#321878] to-[#5925DC] p-4 text-white shadow-[0_14px_30px_-10px_rgba(44,21,105,0.45)] ring-1 ring-white/10 transition-all duration-200 active:scale-[0.98]"
            >
              <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/10 blur-md" />
              <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md border border-white/15 flex items-center justify-center mb-4">
                <Droplets className="w-5.5 h-5.5 text-white" />
              </div>
              <h3 className="font-heading text-base font-bold leading-snug">
                Plumbing
              </h3>
              <p className="text-[11px] text-white/75 mt-1 leading-relaxed">
                Taps, drains, pipe leaks &amp; fittings
              </p>
              <div className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-white/95">
                Book Master
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>

            {/* Electrical Signature Light Luxury Card */}
            <Link
              href="/customer/service/electrical"
              className="group relative overflow-hidden rounded-[24px] bg-white border border-black/[0.07] p-4 text-[#111022] shadow-card hover:shadow-card-hover transition-all duration-200 active:scale-[0.98]"
            >
              <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-[#FEF3C7]/70 blur-md" />
              <div className="w-11 h-11 rounded-2xl bg-[#111022] text-[#FBBF24] flex items-center justify-center mb-4 relative shadow-sm">
                <Zap className="w-5.5 h-5.5" />
              </div>
              <h3 className="font-heading text-base font-bold leading-snug">
                Electrical
              </h3>
              <p className="text-[11px] text-[#64617A] mt-1 leading-relaxed">
                Power, fans, switches &amp; wiring
              </p>
              <div className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#5925DC]">
                Book Master
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          </div>

          {/* Coming Soon Strip (Non-bookable in MVP) */}
          <div className="mt-4">
            <p className="text-[11px] font-semibold text-[#7B7890] uppercase tracking-wider mb-2">
              Expanding Soon
            </p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {COMING_SOON_SERVICES.map((svc) => (
                <button
                  key={svc.slug}
                  type="button"
                  onClick={() => setComingSoonModal(svc.name)}
                  className="bg-white border border-black/[0.06] rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 shrink-0 shadow-[0_1px_2px_rgba(17,16,34,0.03)] hover:border-[#5925DC]/25 transition-colors cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#F4F3F8] text-[#64617A] flex items-center justify-center shrink-0">
                    {comingSoonIcon(svc.slug)}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-semibold text-[#111022] whitespace-nowrap">
                      {svc.name}
                    </p>
                    <p className="text-[10px] font-medium text-[#7B7890]">
                      Coming soon
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Popular Services */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-heading text-base font-bold text-[#111022]">
              Popular services
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {POPULAR_SERVICE_TASKS.map((task) => (
              <Card
                key={task.id}
                interactive
                padding="sm"
                onClick={() => startQuickTask(task.category, task.problemTitle)}
                className="flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-2.5">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      task.category === "plumbing"
                        ? "bg-[#F1EDFD] text-[#5925DC]"
                        : "bg-[#FFFBEB] text-[#B45309]"
                    }`}
                  >
                    {task.category === "plumbing" ? (
                      <Droplets className="w-4 h-4" />
                    ) : (
                      <Zap className="w-4 h-4" />
                    )}
                  </span>
                  <span className="text-[10px] font-medium text-[#64617A] inline-flex items-center gap-1 bg-[#F7F7FA] px-2 py-0.5 rounded-full">
                    <Clock className="w-3 h-3" />
                    {task.durationHint}
                  </span>
                </div>
                <p className="text-xs font-bold text-[#111022] leading-snug">
                  {task.label}
                </p>
                <p className="text-[11px] text-[#64617A] mt-0.5 capitalize">
                  {task.category}
                </p>
              </Card>
            ))}
          </div>
        </section>

        {/* How Mistrify Works */}
        <section>
          <h2 className="font-heading text-base font-bold text-[#111022] mb-3">
            How Mistrify works
          </h2>
          <Card padding="lg">
            <div className="space-y-4">
              {[
                {
                  step: "01",
                  title: "Tell us what needs fixing",
                  desc: "Select a common issue or attach a photo for clarity.",
                },
                {
                  step: "02",
                  title: "Pick a time & local Master",
                  desc: "See real availability and profiles in your neighbourhood.",
                },
                {
                  step: "03",
                  title: "Get it done & rate",
                  desc: "Track confirmation, job completion, and leave feedback.",
                },
              ].map((row, idx) => (
                <div key={row.step} className="flex items-start gap-3.5 relative">
                  {idx < 2 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[14px] top-8 bottom-[-14px] w-px bg-black/[0.08]"
                    />
                  )}
                  <div className="w-7 h-7 rounded-full bg-[#111022] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 relative z-10 tabular-nums">
                    {row.step}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#111022]">{row.title}</p>
                    <p className="text-xs text-[#64617A] leading-relaxed mt-0.5">
                      {row.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* Recently Booked Services */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-heading text-base font-bold text-[#111022]">
              Recently booked services
            </h2>
            {recentBookings.length > 0 && (
              <Link
                href="/customer/bookings"
                className="text-xs font-bold text-[#5925DC]"
              >
                View all
              </Link>
            )}
          </div>

          {loadingBookings ? (
            <Card>
              <p className="text-xs text-[#64617A]">Loading your recent bookings...</p>
            </Card>
          ) : recentBookings.length > 0 ? (
            <div className="space-y-2.5">
              {recentBookings.map((b) => (
                <Link key={b.id} href={`/customer/bookings/${b.id}`} className="block">
                  <Card interactive padding="sm" className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#F4F3F8] text-[#5925DC] flex items-center justify-center shrink-0">
                        {b.category === "plumbing" ? (
                          <Droplets className="w-5 h-5" />
                        ) : (
                          <Zap className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#111022] truncate">
                          {b.problemTitle}
                        </p>
                        <p className="text-[11px] text-[#64617A] truncate">
                          {b.provider?.name ?? "Matching Master"} · {b.scheduledDate}
                        </p>
                      </div>
                    </div>
                    <BookingStatusBadge status={b.status} />
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Card className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#111022]">
                  {status === "authenticated"
                    ? "No bookings yet"
                    : "Sign in to view your booking history"}
                </p>
                <p className="text-[11px] text-[#64617A] mt-0.5">
                  Your upcoming and past home service requests appear here.
                </p>
              </div>
              {status !== "authenticated" && (
                <Link
                  href="/auth/login"
                  className="text-xs font-bold text-white bg-[#111022] px-3.5 py-2 rounded-xl shrink-0"
                >
                  Log In
                </Link>
              )}
            </Card>
          )}
        </section>

        {/* Help & Support */}
        <section>
          <Card
            interactive
            onClick={() => setSupportSheetOpen(true)}
            className="flex items-center justify-between gap-3 bg-[#111022] text-white border-0"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 text-white flex items-center justify-center shrink-0">
                <HeadphonesIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Help &amp; Support</p>
                <p className="text-[11px] text-white/70">
                  Questions about bookings, cancellations or safety?
                </p>
              </div>
            </div>
            <HelpCircle className="w-5 h-5 text-white/75 shrink-0" />
          </Card>
        </section>
      </main>

      <CustomerBottomNav />

      {/* Locality Picker Sheet */}
      <LocalityPickerSheet
        open={locationSheetOpen}
        onClose={() => setLocationSheetOpen(false)}
        value={locality}
        onSelect={handleSelectLocality}
      />

      {/* Coming Soon Info Sheet */}
      <BottomSheet
        open={Boolean(comingSoonModal)}
        onClose={() => setComingSoonModal(null)}
        title={`${comingSoonModal ?? "Service"} — Coming Soon`}
        subtitle="Focused quality first"
      >
        <p className="text-sm text-[#524F66] leading-relaxed">
          In this release, Mistrify is dedicated exclusively to{" "}
          <strong className="text-[#111022]">Plumbing</strong> and{" "}
          <strong className="text-[#111022]">Electrical</strong> services so every
          local booking is dependable. {comingSoonModal} will roll out in an upcoming phase.
        </p>
        <div className="mt-4 flex gap-2">
          <Badge variant="purple">Focused Launch: Plumbing &amp; Electrical</Badge>
        </div>
      </BottomSheet>

      {/* Help & Support Sheet */}
      <BottomSheet
        open={supportSheetOpen}
        onClose={() => setSupportSheetOpen(false)}
        title="Help & Support"
        subtitle="Mistrify Customer Care"
      >
        <div className="space-y-3 text-xs text-[#524F66] leading-relaxed">
          <div className="p-3.5 rounded-2xl bg-[#F7F7FA] border border-black/[0.06]">
            <p className="font-bold text-[#111022] mb-1">
              How are bookings confirmed?
            </p>
            <p>
              After you submit a request, your chosen Master reviews and accepts it. If they are unavailable, Mistrify automatically checks another matching Master in your area.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F7F7FA] border border-black/[0.06]">
            <p className="font-bold text-[#111022] mb-1">
              How do payments work?
            </p>
            <p>
              In-app payments are not enabled in this release. Please settle service charges directly with your Master once the work is completed.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F7F7FA] border border-black/[0.06]">
            <p className="font-bold text-[#111022] mb-1">Need direct assistance?</p>
            <p>Email support@mistrify.app · Available 8 AM – 9 PM daily.</p>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
