import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { findFallbackProvider, safeJsonParse } from "@/lib/booking-workflow";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        provider: {
          include: {
            user: { select: { id: true, name: true, phone: true, avatarUrl: true } },
          },
        },
        review: {
          include: { customer: { select: { name: true, avatarUrl: true } } },
        },
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const isCustomerOwner = booking.customerId === session.user.id;
    const isProviderOwner = booking.provider?.userId === session.user.id;
    if (!isCustomerOwner && !isProviderOwner) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({
      booking: {
        id: booking.id,
        bookingCode: booking.bookingCode,
        customerId: booking.customerId,
        customerName: booking.customer.name,
        customerPhone: booking.customer.phone,
        providerId: booking.providerId,
        provider: booking.provider
          ? {
              id: booking.provider.id,
              name: booking.provider.user.name,
              phone: booking.provider.user.phone,
              avatarUrl: booking.provider.user.avatarUrl,
              specialization: booking.provider.specialization,
              experienceYears: booking.provider.experienceYears,
              rating: booking.provider.rating,
              isVerified: booking.provider.isVerified,
              workingArea: booking.provider.workingArea,
            }
          : null,
        category: booking.category,
        problemTitle: booking.problemTitle,
        problemDescription: booking.problemDescription,
        imageUrl: booking.imageUrl,
        scheduledDate: booking.scheduledDate,
        timeSlot: booking.timeSlot,
        timeSlotLabel: booking.timeSlotLabel,
        locality: booking.locality,
        serviceAddress: booking.serviceAddress,
        status: booking.status,
        reassignedFromProviderName: booking.reassignedFromProviderName,
        statusNote: booking.statusNote,
        acceptedAt: booking.acceptedAt?.toISOString() ?? null,
        completedAt: booking.completedAt?.toISOString() ?? null,
        cancelledAt: booking.cancelledAt?.toISOString() ?? null,
        createdAt: booking.createdAt.toISOString(),
        review: booking.review
          ? {
              id: booking.review.id,
              bookingId: booking.review.bookingId,
              customerName: booking.review.customer.name,
              customerAvatar: booking.review.customer.avatarUrl,
              rating: booking.review.rating,
              comment: booking.review.comment,
              tags: safeJsonParse<string[]>(booking.review.tags, []),
              createdAt: booking.review.createdAt.toISOString(),
            }
          : null,
      },
    });
  } catch (err) {
    console.error("GET /api/bookings/[id] error:", err);
    return NextResponse.json({ error: "Failed to fetch booking" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const { action, reason } = body as {
      action: "ACCEPT" | "DECLINE" | "COMPLETE" | "CANCEL";
      reason?: string;
    };

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        customer: true,
        provider: { include: { user: true } },
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (action === "ACCEPT") {
      if (booking.provider?.userId !== session.user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (booking.status !== "PENDING") {
        return NextResponse.json(
          { error: "Only pending requests can be accepted." },
          { status: 400 }
        );
      }

      const updated = await prisma.booking.update({
        where: { id: booking.id },
        data: {
          status: "ACCEPTED",
          acceptedAt: new Date(),
          statusNote: null,
        },
      });

      await prisma.notification.create({
        data: {
          userId: booking.customerId,
          title: "Booking Accepted!",
          message: `${booking.provider.user.name} accepted booking ${booking.bookingCode} for ${booking.scheduledDate} (${booking.timeSlotLabel}).`,
          type: "BOOKING_ACCEPTED",
          bookingId: booking.id,
        },
      });

      return NextResponse.json({ booking: updated });
    }

    if (action === "DECLINE") {
      if (booking.provider?.userId !== session.user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (booking.status !== "PENDING") {
        return NextResponse.json(
          { error: "Only pending requests can be declined." },
          { status: 400 }
        );
      }

      const declinedIds = safeJsonParse<string[]>(booking.declinedProviderIds, []);
      if (booking.providerId && !declinedIds.includes(booking.providerId)) {
        declinedIds.push(booking.providerId);
      }

      const fallback = await findFallbackProvider({
        category: booking.category,
        locality: booking.locality,
        scheduledDate: booking.scheduledDate,
        timeSlot: booking.timeSlot,
        excludeProviderIds: declinedIds,
      });

      if (fallback) {
        const updated = await prisma.booking.update({
          where: { id: booking.id },
          data: {
            providerId: fallback.id,
            declinedProviderIds: JSON.stringify(declinedIds),
            reassignedFromProviderName: booking.provider.user.name,
            status: "PENDING",
            statusNote: `Reassigned to ${fallback.user.name} after ${booking.provider.user.name} was unavailable.`,
          },
        });

        await prisma.notification.create({
          data: {
            userId: fallback.userId,
            title: "New Service Request",
            message: `${booking.customer.name} needs ${booking.problemTitle} on ${booking.scheduledDate} (${booking.timeSlotLabel}).`,
            type: "BOOKING_NEW",
            bookingId: booking.id,
          },
        });

        await prisma.notification.create({
          data: {
            userId: booking.customerId,
            title: "Request Routed to Another Master",
            message: `${booking.provider.user.name} couldn't take ${booking.bookingCode}. Your request was sent to ${fallback.user.name}.`,
            type: "BOOKING_REASSIGNED",
            bookingId: booking.id,
          },
        });

        return NextResponse.json({ booking: updated, reassignedTo: fallback.user.name });
      } else {
        const updated = await prisma.booking.update({
          where: { id: booking.id },
          data: {
            status: "DECLINED",
            declinedProviderIds: JSON.stringify(declinedIds),
            statusNote:
              reason ||
              "No other professional is currently available for this time slot.",
          },
        });

        await prisma.notification.create({
          data: {
            userId: booking.customerId,
            title: "Professional Unavailable",
            message: `Booking ${booking.bookingCode} was declined and no alternate professional was free for ${booking.timeSlotLabel}. Please select another slot.`,
            type: "BOOKING_DECLINED",
            bookingId: booking.id,
          },
        });

        return NextResponse.json({ booking: updated, reassignedTo: null });
      }
    }

    if (action === "COMPLETE") {
      if (booking.provider?.userId !== session.user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (booking.status !== "ACCEPTED") {
        return NextResponse.json(
          { error: "Only accepted bookings can be marked as done." },
          { status: 400 }
        );
      }

      const [updated] = await prisma.$transaction([
        prisma.booking.update({
          where: { id: booking.id },
          data: {
            status: "COMPLETED",
            completedAt: new Date(),
          },
        }),
        prisma.providerProfile.update({
          where: { id: booking.provider.id },
          data: { completedJobs: { increment: 1 } },
        }),
      ]);

      await prisma.notification.create({
        data: {
          userId: booking.customerId,
          title: "Job Completed — Rate Your Experience",
          message: `${booking.provider.user.name} marked booking ${booking.bookingCode} as done. Tap to share your feedback!`,
          type: "BOOKING_COMPLETED",
          bookingId: booking.id,
        },
      });

      return NextResponse.json({ booking: updated });
    }

    if (action === "CANCEL") {
      if (booking.customerId !== session.user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (!["PENDING", "ACCEPTED"].includes(booking.status)) {
        return NextResponse.json(
          { error: "This booking can no longer be cancelled." },
          { status: 400 }
        );
      }

      const updated = await prisma.booking.update({
        where: { id: booking.id },
        data: {
          status: "CANCELLED",
          cancelledAt: new Date(),
          statusNote: reason || "Cancelled by customer",
        },
      });

      if (booking.provider) {
        await prisma.notification.create({
          data: {
            userId: booking.provider.userId,
            title: "Booking Cancelled",
            message: `${booking.customer.name} cancelled booking ${booking.bookingCode} (${booking.scheduledDate}, ${booking.timeSlotLabel}).`,
            type: "BOOKING_CANCELLED",
            bookingId: booking.id,
          },
        });
      }

      return NextResponse.json({ booking: updated });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    console.error("PATCH /api/bookings/[id] error:", err);
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}
