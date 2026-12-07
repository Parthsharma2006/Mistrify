import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { findLocalityMeta } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      email,
      phone,
      password,
      role = "CUSTOMER",
      locality = "Koramangala",
      address = "",
      // Optional provider registration fields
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
      avatarUrl,
    } = body;

    if (!name?.trim() || !email?.trim() || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const normalizedRole = role === "PROVIDER" ? "PROVIDER" : "CUSTOMER";

    const areaName = workingArea || locality || "Koramangala";
    const locObj = findLocalityMeta(areaName);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        phone: phone?.trim() || null,
        passwordHash,
        role: normalizedRole,
        locality: areaName,
        address: address?.trim() || null,
        avatarUrl: avatarUrl || null,
        ...(normalizedRole === "PROVIDER"
          ? {
              providerProfile: {
                create: {
                  category: category === "electrical" ? "electrical" : "plumbing",
                  specialization:
                    specialization?.trim() ||
                    (category === "electrical"
                      ? "Residential Electrician"
                      : "Residential Plumber"),
                  experienceYears: Number(experienceYears) || 0,
                  skills: JSON.stringify(Array.isArray(skills) ? skills : []),
                  about: about?.trim() || "",
                  workingArea: areaName,
                  serviceAddress: serviceAddress?.trim() || address?.trim() || areaName,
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
                  isOnline: true,
                  isVerified: false, // Never auto-verify in MVP
                  isDemoSeed: false,
                  latitude: locObj?.lat ?? null,
                  longitude: locObj?.lng ?? null,
                },
              },
            }
          : {}),
      },
      include: { providerProfile: true },
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          locality: user.locality,
          providerId: user.providerProfile?.id ?? null,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Unable to complete registration." },
      { status: 500 }
    );
  }
}
