import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  computeDistanceKm,
  findLocalityMeta,
  getDayAbbrev,
  isSameAreaOrCity,
} from "@/lib/constants";
import { safeJsonParse } from "@/lib/booking-workflow";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const locality = searchParams.get("locality");
    const date = searchParams.get("date");
    const timeSlot = searchParams.get("timeSlot");
    const minRating = Number(searchParams.get("minRating") || 0);
    const minExp = Number(searchParams.get("minExp") || 0);
    const onlyAvailable = searchParams.get("onlyAvailable") === "true";

    const providers = await prisma.providerProfile.findMany({
      where: {
        ...(category ? { category } : {}),
        ...(minExp > 0 ? { experienceYears: { gte: minExp } } : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
            avatarUrl: true,
          },
        },
        bookings:
          date && timeSlot
            ? {
                where: {
                  scheduledDate: date,
                  timeSlot,
                  status: { in: ["PENDING", "ACCEPTED"] },
                },
                select: { id: true },
              }
            : false,
      },
      orderBy: [{ isOnline: "desc" }, { rating: "desc" }, { completedJobs: "desc" }],
    });

    const customerLoc = findLocalityMeta(locality);

    const dayAbbrev = date ? getDayAbbrev(date) : null;

    let mapped = providers.map((p) => {
      const workingDays = safeJsonParse<string[]>(p.workingDays, []);
      const availableSlots = safeJsonParse<string[]>(p.availableSlots, []);
      const skills = safeJsonParse<string[]>(p.skills, []);

      let isAvailableForSelectedSlot = p.isOnline;
      if (date && timeSlot) {
        const worksDay = dayAbbrev ? workingDays.includes(dayAbbrev) : true;
        const worksSlot = availableSlots.includes(timeSlot);
        const hasConflict = Array.isArray(p.bookings) && p.bookings.length > 0;
        isAvailableForSelectedSlot = p.isOnline && worksDay && worksSlot && !hasConflict;
      }

      const rawDistance = customerLoc
        ? computeDistanceKm(customerLoc.lat, customerLoc.lng, p.latitude, p.longitude)
        : null;
      const distanceKm = rawDistance !== null && rawDistance <= 50 ? rawDistance : null;

      return {
        id: p.id,
        userId: p.userId,
        name: p.user.name,
        phone: p.user.phone,
        avatarUrl: p.user.avatarUrl,
        category: p.category,
        specialization: p.specialization,
        experienceYears: p.experienceYears,
        skills,
        about: p.about,
        workingArea: p.workingArea,
        serviceAddress: p.serviceAddress,
        workingDays,
        workingHoursStart: p.workingHoursStart,
        workingHoursEnd: p.workingHoursEnd,
        availableSlots,
        isOnline: p.isOnline,
        isVerified: p.isVerified,
        isDemoSeed: p.isDemoSeed,
        latitude: p.latitude,
        longitude: p.longitude,
        distanceKm,
        completedJobs: p.completedJobs,
        rating: p.rating,
        reviewCount: p.reviewCount,
        isAvailableForSelectedSlot,
      };
    });

    if (minRating > 0) {
      mapped = mapped.filter((p) => (p.rating ?? 0) >= minRating);
    }

    if (onlyAvailable) {
      mapped = mapped.filter((p) => p.isAvailableForSelectedSlot);
    }

    // Sort: available first, exact locality / same city first, then rating
    mapped.sort((a, b) => {
      if (a.isAvailableForSelectedSlot !== b.isAvailableForSelectedSlot) {
        return a.isAvailableForSelectedSlot ? -1 : 1;
      }
      if (locality) {
        const aExact = a.workingArea.toLowerCase() === locality.toLowerCase() ? 0 : 1;
        const bExact = b.workingArea.toLowerCase() === locality.toLowerCase() ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
        const aCity = isSameAreaOrCity(a.workingArea, locality) ? 0 : 1;
        const bCity = isSameAreaOrCity(b.workingArea, locality) ? 0 : 1;
        if (aCity !== bCity) return aCity - bCity;
      }
      return (b.rating ?? 0) - (a.rating ?? 0);
    });

    return NextResponse.json({ providers: mapped });
  } catch (err) {
    console.error("GET /api/providers error:", err);
    return NextResponse.json({ error: "Failed to load providers" }, { status: 500 });
  }
}
