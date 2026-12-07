import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDayAbbrev, isSameAreaOrCity, TIME_SLOTS } from "@/lib/constants";
import { safeJsonParse } from "@/lib/booking-workflow";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") || "plumbing";
    const locality = searchParams.get("locality");
    const date = searchParams.get("date");

    if (!date) {
      return NextResponse.json({ error: "date is required" }, { status: 400 });
    }

    const dayAbbrev = getDayAbbrev(date);

    const providers = await prisma.providerProfile.findMany({
      where: {
        category,
        isOnline: true,
      },
      include: {
        bookings: {
          where: {
            scheduledDate: date,
            status: { in: ["PENDING", "ACCEPTED"] },
          },
          select: { timeSlot: true },
        },
      },
    });

    // Prioritize same locality / same city Masters if available, else fallback to all active Masters
    const localProviders = locality
      ? providers.filter((p) => isSameAreaOrCity(p.workingArea, locality))
      : providers;
    const pool = localProviders.length > 0 ? localProviders : providers;

    // Evaluate current India Standard Time (UTC+5:30) consistently across local & cloud servers
    const istNow = new Date(Date.now() + 330 * 60 * 1000);
    const todayStr = `${istNow.getUTCFullYear()}-${String(istNow.getUTCMonth() + 1).padStart(
      2,
      "0"
    )}-${String(istNow.getUTCDate()).padStart(2, "0")}`;
    const currentHour = istNow.getUTCHours();

    const slots = TIME_SLOTS.map((slot) => {
      const isPastToday = date === todayStr && slot.startHour + 1 <= currentHour;

      let availableCount = 0;
      for (const p of pool) {
        const worksDay = safeJsonParse<string[]>(p.workingDays, []).includes(dayAbbrev);
        const worksSlot = safeJsonParse<string[]>(p.availableSlots, []).includes(slot.id);
        const hasBooking = p.bookings.some((b) => b.timeSlot === slot.id);
        if (worksDay && worksSlot && !hasConflict(hasBooking) && !isPastToday) {
          availableCount++;
        }
      }

      return {
        ...slot,
        available: availableCount > 0,
        availableProviderCount: availableCount,
        isPastToday,
      };
    });

    const usesDemoProviders = pool.some((p) => p.isDemoSeed);

    return NextResponse.json({
      date,
      dayAbbrev,
      localityScope: localProviders.length > 0 ? locality : "All nearby areas",
      usesDemoProviders,
      slots,
    });
  } catch (err) {
    console.error("GET /api/availability error:", err);
    return NextResponse.json({ error: "Failed to check availability" }, { status: 500 });
  }
}

function hasConflict(flag: boolean): boolean {
  return flag;
}
