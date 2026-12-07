import { prisma } from "@/lib/prisma";
import { getDayAbbrev, isSameAreaOrCity } from "@/lib/constants";

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function generateBookingCode(): Promise<string> {
  const num = Math.floor(1000 + Math.random() * 9000);
  const code = `MST-${num}`;
  const existing = await prisma.booking.findUnique({ where: { bookingCode: code } });
  if (existing) {
    return `MST-${Math.floor(10000 + Math.random() * 89999)}`;
  }
  return code;
}

/**
 * Checks whether a provider is configured to work on the given date/slot
 * and does not already have an active (PENDING or ACCEPTED) booking for that slot.
 */
export async function isProviderAvailableForSlot(
  providerId: string,
  scheduledDate: string,
  timeSlot: string
): Promise<boolean> {
  const provider = await prisma.providerProfile.findUnique({
    where: { id: providerId },
  });
  if (!provider || !provider.isOnline) return false;

  const dayName = getDayAbbrev(scheduledDate);
  const workingDays = safeJsonParse<string[]>(provider.workingDays, []);
  if (!workingDays.includes(dayName)) return false;

  const slots = safeJsonParse<string[]>(provider.availableSlots, []);
  if (!slots.includes(timeSlot)) return false;

  const conflict = await prisma.booking.findFirst({
    where: {
      providerId,
      scheduledDate,
      timeSlot,
      status: { in: ["PENDING", "ACCEPTED"] },
    },
  });

  return !conflict;
}

/**
 * Finds the next suitable available provider when the assigned provider declines.
 */
export async function findFallbackProvider(params: {
  category: string;
  locality: string;
  scheduledDate: string;
  timeSlot: string;
  excludeProviderIds: string[];
}) {
  const candidates = await prisma.providerProfile.findMany({
    where: {
      category: params.category,
      isOnline: true,
      id: { notIn: params.excludeProviderIds },
    },
    include: { user: true },
    orderBy: [{ rating: "desc" }, { completedJobs: "desc" }],
  });

  // Prioritize same locality / same city first, then any active area
  const sorted = [...candidates].sort((a, b) => {
    const aSame = isSameAreaOrCity(a.workingArea, params.locality) ? 0 : 1;
    const bSame = isSameAreaOrCity(b.workingArea, params.locality) ? 0 : 1;
    return aSame - bSame;
  });

  for (const candidate of sorted) {
    const ok = await isProviderAvailableForSlot(
      candidate.id,
      params.scheduledDate,
      params.timeSlot
    );
    if (ok) return candidate;
  }

  return null;
}

export async function recalculateProviderRating(providerId: string) {
  const reviews = await prisma.review.findMany({
    where: { providerId },
    select: { rating: true },
  });
  const count = reviews.length;
  if (count === 0) {
    await prisma.providerProfile.update({
      where: { id: providerId },
      data: { rating: null, reviewCount: 0 },
    });
    return;
  }
  const avg = reviews.reduce((acc, r) => acc + r.rating, 0) / count;
  await prisma.providerProfile.update({
    where: { id: providerId },
    data: {
      rating: Math.round(avg * 10) / 10,
      reviewCount: count,
    },
  });
}

export function computeProviderCompletion(profile: {
  name?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  category?: string | null;
  specialization?: string | null;
  experienceYears?: number | null;
  skills?: string[] | string | null;
  about?: string | null;
  workingArea?: string | null;
  serviceAddress?: string | null;
  workingHoursStart?: string | null;
  workingHoursEnd?: string | null;
}): { percentage: number; missing: string[] } {
  const skillsArr = Array.isArray(profile.skills)
    ? profile.skills
    : safeJsonParse<string[]>(profile.skills, []);

  const checks: Array<{ label: string; ok: boolean }> = [
    { label: "Full name", ok: Boolean(profile.name?.trim()) },
    { label: "Mobile number", ok: Boolean(profile.phone?.trim()) },
    { label: "Profile photo", ok: Boolean(profile.avatarUrl?.trim()) },
    { label: "Service category", ok: Boolean(profile.category?.trim()) },
    { label: "Skills", ok: skillsArr.length > 0 },
    { label: "About bio", ok: Boolean(profile.about?.trim() && profile.about.trim().length >= 10) },
    { label: "Working area", ok: Boolean(profile.workingArea?.trim()) },
    { label: "Service locality / address", ok: Boolean(profile.serviceAddress?.trim()) },
    { label: "Working hours", ok: Boolean(profile.workingHoursStart && profile.workingHoursEnd) },
  ];

  const completed = checks.filter((c) => c.ok).length;
  const percentage = Math.round((completed / checks.length) * 100);
  const missing = checks.filter((c) => !c.ok).map((c) => c.label);
  return { percentage, missing };
}
