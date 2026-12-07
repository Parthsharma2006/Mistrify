import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTimeSlotById } from "@/lib/constants";
import {
  generateBookingCode,
  isProviderAvailableForSlot,
  safeJsonParse,
} from "@/lib/booking-workflow";

export const dynamic = "force-dynamic";

function formatBooking(b: {
  id: string;
  bookingCode: string;
  customerId: string;
  customer: { id: string; name: string; phone: string | null };
  providerId: string | null;
  provider: {
    id: string;
    specialization: string;
    experienceYears: number;
    rating: number | null;
    isVerified: boolean;
    workingArea: string;
    user: { name: string; phone: string | null; avatarUrl: string | null };
  } | null;
  category: string;
  problemTitle: string;
  problemDescription: string;
  imageUrl: string | null;
  scheduledDate: string;
  timeSlot: string;
  timeSlotLabel: string;
  locality: string;
  serviceAddress: string;
  status: string;
  reassignedFromProviderName: string | null;
  statusNote: string | null;
  acceptedAt: Date | null;
  completedAt: Date | null;
  cancelledAt: Date | null;
  createdAt: Date;
  review: {
    id: string;
    bookingId: string;
    rating: number;
    comment: string;
    tags: string;
    createdAt: Date;
    customer: { name: string; avatarUrl: string | null };
  } | null;
}) {
  return {
    id: b.id,
    bookingCode: b.bookingCode,
    customerId: b.customerId,
    customerName: b.customer.name,
    customerPhone: b.customer.phone,
    providerId: b.providerId,
    provider: b.provider
      ? {
          id: b.provider.id,
          name: b.provider.user.name,
          phone: b.provider.user.phone,
          avatarUrl: b.provider.user.avatarUrl,
          specialization: b.provider.specialization,
          experienceYears: b.provider.experienceYears,
          rating: b.provider.rating,
          isVerified: b.provider.isVerified,
          workingArea: b.provider.workingArea,
        }
      : null,
    category: b.category,
    problemTitle: b.problemTitle,
    problemDescription: b.problemDescription,
    imageUrl: b.imageUrl,
    scheduledDate: b.scheduledDate,
    timeSlot: b.timeSlot,
    timeSlotLabel: b.timeSlotLabel,
    locality: b.locality,
    serviceAddress: b.serviceAddress,
    status: b.status,
    reassignedFromProviderName: b.reassignedFromProviderName,
    statusNote: b.statusNote,
    acceptedAt: b.acceptedAt?.toISOString() ?? null,
    completedAt: b.completedAt?.toISOString() ?? null,
    cancelledAt: b.cancelledAt?.toISOString() ?? null,
    createdAt: b.createdAt.toISOString(),
    review: b.review
      ? {
          id: b.review.id,
          bookingId: b.review.bookingId,
          customerName: b.review.customer.name,
          customerAvatar: b.review.customer.avatarUrl,
          rating: b.review.rating,
          comment: b.review.comment,
          tags: safeJsonParse<string[]>(b.review.tags, []),
          createdAt: b.review.createdAt.toISOString(),
        }
      : null,
  };
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope"); // "provider" | "customer"

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { providerProfile: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const isProviderScope =
      scope === "provider" || (scope !== "customer" && user.role === "PROVIDER");

    if (isProviderScope) {
      if (!user.providerProfile) {
        return NextResponse.json({ bookings: [] });
      }
      const bookings = await prisma.booking.findMany({
        where: { providerId: user.providerProfile.id },
        include: {
          customer: { select: { id: true, name: true, phone: true } },
          provider: {
            include: {
              user: { select: { name: true, phone: true, avatarUrl: true } },
            },
          },
          review: {
            include: { customer: { select: { name: true, avatarUrl: true } } },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({ bookings: bookings.map(formatBooking) });
    }

    const bookings = await prisma.booking.findMany({
      where: { customerId: user.id },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        provider: {
          include: {
            user: { select: { name: true, phone: true, avatarUrl: true } },
          },
        },
        review: {
          include: { customer: { select: { name: true, avatarUrl: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ bookings: bookings.map(formatBooking) });
  } catch (err) {
    console.error("GET /api/bookings error:", err);
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Please sign in to create a booking." }, { status: 401 });
    }

    const body = await req.json();
    const {
      category,
      problemTitle,
      problemDescription,
      imageUrl,
      scheduledDate,
      timeSlot,
      providerId,
      locality,
      serviceAddress,
    } = body;

    if (
      !category ||
      !problemTitle?.trim() ||
      !problemDescription?.trim() ||
      !scheduledDate ||
      !timeSlot ||
      !providerId ||
      !serviceAddress?.trim()
    ) {
      return NextResponse.json(
        { error: "All required booking details must be completed." },
        { status: 400 }
      );
    }

    const slotObj = getTimeSlotById(timeSlot);
    if (!slotObj) {
      return NextResponse.json({ error: "Invalid time slot selected." }, { status: 400 });
    }

    const provider = await prisma.providerProfile.findUnique({
      where: { id: providerId },
      include: { user: true },
    });
    if (!provider) {
      return NextResponse.json({ error: "Selected professional not found." }, { status: 404 });
    }

    const available = await isProviderAvailableForSlot(providerId, scheduledDate, timeSlot);
    if (!available) {
      return NextResponse.json(
        {
          error:
            "This professional is no longer available for the selected date and time slot. Please choose another slot or professional.",
        },
        { status: 409 }
      );
    }

    const bookingCode = await generateBookingCode();
    const customer = await prisma.user.findUnique({ where: { id: session.user.id } });

    const booking = await prisma.booking.create({
      data: {
        bookingCode,
        customerId: session.user.id,
        providerId: provider.id,
        category,
        problemTitle: problemTitle.trim(),
        problemDescription: problemDescription.trim(),
        imageUrl: imageUrl || null,
        scheduledDate,
        timeSlot,
        timeSlotLabel: slotObj.label,
        locality: locality || customer?.locality || provider.workingArea,
        serviceAddress: serviceAddress.trim(),
        status: "PENDING",
      },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        provider: {
          include: {
            user: { select: { name: true, phone: true, avatarUrl: true } },
          },
        },
        review: {
          include: { customer: { select: { name: true, avatarUrl: true } } },
        },
      },
    });

    // Save address to customer profile for convenience if they didn't have one
    if (customer && !customer.address) {
      await prisma.user.update({
        where: { id: customer.id },
        data: { address: serviceAddress.trim(), locality: booking.locality },
      });
    }

    // Notify assigned provider
    await prisma.notification.create({
      data: {
        userId: provider.userId,
        title: `New ${category === "plumbing" ? "Plumbing" : "Electrical"} Request`,
        message: `${booking.customer.name} needs help with "${booking.problemTitle}" on ${scheduledDate} (${slotObj.label}).`,
        type: "BOOKING_NEW",
        bookingId: booking.id,
      },
    });

    return NextResponse.json({ booking: formatBooking(booking) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/bookings error:", err);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}
