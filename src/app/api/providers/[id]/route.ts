import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeDistanceKm, findLocalityMeta, getDayAbbrev } from "@/lib/constants";
import { safeJsonParse } from "@/lib/booking-workflow";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(req.url);
    const locality = searchParams.get("locality");
    const date = searchParams.get("date");
    const timeSlot = searchParams.get("timeSlot");

    const provider = await prisma.providerProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, phone: true, avatarUrl: true },
        },
        reviews: {
          include: {
            customer: { select: { name: true, avatarUrl: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!provider) {
      return NextResponse.json({ error: "Provider not found" }, { status: 404 });
    }

    const workingDays = safeJsonParse<string[]>(provider.workingDays, []);
    const availableSlots = safeJsonParse<string[]>(provider.availableSlots, []);
    const skills = safeJsonParse<string[]>(provider.skills, []);

    let isAvailableForSelectedSlot = provider.isOnline;
    if (date && timeSlot) {
      const worksDay = workingDays.includes(getDayAbbrev(date));
      const worksSlot = availableSlots.includes(timeSlot);
      const conflict = await prisma.booking.findFirst({
        where: {
          providerId: provider.id,
          scheduledDate: date,
          timeSlot,
          status: { in: ["PENDING", "ACCEPTED"] },
        },
      });
      isAvailableForSelectedSlot = provider.isOnline && worksDay && worksSlot && !conflict;
    }

    const customerLoc = findLocalityMeta(locality);

    const rawDistance = customerLoc
      ? computeDistanceKm(
          customerLoc.lat,
          customerLoc.lng,
          provider.latitude,
          provider.longitude
        )
      : null;
    const distanceKm = rawDistance !== null && rawDistance <= 50 ? rawDistance : null;

    return NextResponse.json({
      provider: {
        id: provider.id,
        userId: provider.userId,
        name: provider.user.name,
        phone: provider.user.phone,
        avatarUrl: provider.user.avatarUrl,
        category: provider.category,
        specialization: provider.specialization,
        experienceYears: provider.experienceYears,
        skills,
        about: provider.about,
        workingArea: provider.workingArea,
        serviceAddress: provider.serviceAddress,
        workingDays,
        workingHoursStart: provider.workingHoursStart,
        workingHoursEnd: provider.workingHoursEnd,
        availableSlots,
        isOnline: provider.isOnline,
        isVerified: provider.isVerified,
        isDemoSeed: provider.isDemoSeed,
        latitude: provider.latitude,
        longitude: provider.longitude,
        distanceKm,
        completedJobs: provider.completedJobs,
        rating: provider.rating,
        reviewCount: provider.reviewCount,
        isAvailableForSelectedSlot,
        reviews: provider.reviews.map((r) => ({
          id: r.id,
          bookingId: r.bookingId,
          customerName: r.customer.name,
          customerAvatar: r.customer.avatarUrl,
          rating: r.rating,
          comment: r.comment,
          tags: safeJsonParse<string[]>(r.tags, []),
          createdAt: r.createdAt.toISOString(),
        })),
      },
    });
  } catch (err) {
    console.error("GET /api/providers/[id] error:", err);
    return NextResponse.json({ error: "Failed to load provider" }, { status: 500 });
  }
}
