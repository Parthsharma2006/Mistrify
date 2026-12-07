import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { findLocalityMeta } from "@/lib/constants";
import { computeProviderCompletion, safeJsonParse } from "@/lib/booking-workflow";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        providerProfile: {
          include: {
            reviews: {
              include: { customer: { select: { name: true, avatarUrl: true } } },
              orderBy: { createdAt: "desc" },
            },
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!user.providerProfile) {
      return NextResponse.json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          avatarUrl: user.avatarUrl,
          locality: user.locality,
          role: user.role,
        },
        provider: null,
      });
    }

    const p = user.providerProfile;
    const skills = safeJsonParse<string[]>(p.skills, []);
    const workingDays = safeJsonParse<string[]>(p.workingDays, []);
    const availableSlots = safeJsonParse<string[]>(p.availableSlots, []);

    const completion = computeProviderCompletion({
      name: user.name,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      category: p.category,
      specialization: p.specialization,
      experienceYears: p.experienceYears,
      skills,
      about: p.about,
      workingArea: p.workingArea,
      serviceAddress: p.serviceAddress,
      workingHoursStart: p.workingHoursStart,
      workingHoursEnd: p.workingHoursEnd,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        locality: user.locality,
        role: user.role,
      },
      provider: {
        id: p.id,
        userId: p.userId,
        name: user.name,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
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
        completedJobs: p.completedJobs,
        rating: p.rating,
        reviewCount: p.reviewCount,
        completion,
        reviews: p.reviews.map((r) => ({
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
    console.error("GET /api/providers/me error:", err);
    return NextResponse.json({ error: "Failed to load profile" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      name,
      phone,
      avatarUrl,
      category,
      specialization,
      experienceYears,
      skills,
      about,
      workingArea,
      serviceAddress,
      workingDays,
      workingHoursStart,
      workingHoursEnd,
      availableSlots,
      isOnline,
    } = body;

    const existingUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { providerProfile: true },
    });

    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const area = workingArea || existingUser.providerProfile?.workingArea || "Koramangala";
    const locObj = findLocalityMeta(area);

    await prisma.user.update({
      where: { id: existingUser.id },
      data: {
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(phone !== undefined ? { phone: phone?.trim() || null } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl: avatarUrl || null } : {}),
        ...(workingArea !== undefined ? { locality: workingArea } : {}),
        role: "PROVIDER",
      },
    });

    if (existingUser.providerProfile) {
      await prisma.providerProfile.update({
        where: { id: existingUser.providerProfile.id },
        data: {
          ...(category !== undefined ? { category } : {}),
          ...(specialization !== undefined ? { specialization } : {}),
          ...(experienceYears !== undefined ? { experienceYears: Number(experienceYears) || 0 } : {}),
          ...(skills !== undefined ? { skills: JSON.stringify(skills) } : {}),
          ...(about !== undefined ? { about } : {}),
          ...(workingArea !== undefined
            ? {
                workingArea,
                latitude: locObj?.lat ?? null,
                longitude: locObj?.lng ?? null,
              }
            : {}),
          ...(serviceAddress !== undefined ? { serviceAddress } : {}),
          ...(workingDays !== undefined ? { workingDays: JSON.stringify(workingDays) } : {}),
          ...(workingHoursStart !== undefined ? { workingHoursStart } : {}),
          ...(workingHoursEnd !== undefined ? { workingHoursEnd } : {}),
          ...(availableSlots !== undefined
            ? { availableSlots: JSON.stringify(availableSlots) }
            : {}),
          ...(typeof isOnline === "boolean" ? { isOnline } : {}),
        },
      });
    } else {
      await prisma.providerProfile.create({
        data: {
          userId: existingUser.id,
          category: category === "electrical" ? "electrical" : "plumbing",
          specialization:
            specialization ||
            (category === "electrical" ? "Residential Electrician" : "Residential Plumber"),
          experienceYears: Number(experienceYears) || 0,
          skills: JSON.stringify(Array.isArray(skills) ? skills : []),
          about: about || "",
          workingArea: area,
          serviceAddress: serviceAddress || area,
          workingDays: JSON.stringify(
            Array.isArray(workingDays) && workingDays.length > 0
              ? workingDays
              : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
          ),
          workingHoursStart: workingHoursStart || "09:00",
          workingHoursEnd: workingHoursEnd || "19:00",
          availableSlots: JSON.stringify(
            Array.isArray(availableSlots) && availableSlots.length > 0
              ? availableSlots
              : ["09-11", "11-13", "13-15", "15-17", "17-19"]
          ),
          isOnline: typeof isOnline === "boolean" ? isOnline : true,
          isVerified: false,
          isDemoSeed: false,
          latitude: locObj?.lat ?? null,
          longitude: locObj?.lng ?? null,
        },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PATCH /api/providers/me error:", err);
    return NextResponse.json({ error: "Failed to update provider profile" }, { status: 500 });
  }
}
