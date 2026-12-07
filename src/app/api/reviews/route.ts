import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { recalculateProviderRating } from "@/lib/booking-workflow";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { bookingId, rating, comment, tags } = body as {
      bookingId: string;
      rating: number;
      comment?: string;
      tags?: string[];
    };

    if (!bookingId || !rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Please provide a rating between 1 and 5 stars." },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { review: true, provider: true, customer: true },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.customerId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (booking.status !== "COMPLETED") {
      return NextResponse.json(
        { error: "Ratings are only allowed after the job is marked completed." },
        { status: 400 }
      );
    }

    if (booking.review) {
      return NextResponse.json(
        { error: "You have already reviewed this booking." },
        { status: 409 }
      );
    }

    if (!booking.providerId || !booking.provider) {
      return NextResponse.json(
        { error: "No provider associated with this booking." },
        { status: 400 }
      );
    }

    const review = await prisma.review.create({
      data: {
        bookingId: booking.id,
        customerId: session.user.id,
        providerId: booking.providerId,
        rating: Math.round(rating),
        comment: comment?.trim() || "",
        tags: JSON.stringify(Array.isArray(tags) ? tags : []),
      },
    });

    await recalculateProviderRating(booking.providerId);

    await prisma.notification.create({
      data: {
        userId: booking.provider.userId,
        title: `New ${rating}-Star Review`,
        message: `${booking.customer.name} left a ${rating}★ review for booking ${booking.bookingCode}.`,
        type: "REVIEW_RECEIVED",
        bookingId: booking.id,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reviews error:", err);
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
