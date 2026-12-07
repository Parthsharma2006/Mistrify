import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function formatDateOffset(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

async function main() {
  const passwordHash = await bcrypt.hash("mistrify123", 10);

  // Clear existing data in safe order for clean idempotent seeding
  await prisma.notification.deleteMany();
  await prisma.review.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.providerProfile.deleteMany();
  await prisma.user.deleteMany();

  // 1. Demo Customer
  const customer = await prisma.user.create({
    data: {
      name: "Aarav Mehta",
      email: "customer@mistrify.app",
      phone: "+91 98450 11223",
      passwordHash,
      role: "CUSTOMER",
      locality: "Koramangala",
      address: "Flat 302, Oakwood Residency, 4th Block, Koramangala, Bengaluru",
      avatarUrl: "/avatars/customer-aarav.svg",
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      name: "Priya Menon",
      email: "priya@mistrify.app",
      phone: "+91 98451 44556",
      passwordHash,
      role: "CUSTOMER",
      locality: "Indiranagar",
      address: "18, 12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru",
      avatarUrl: "/avatars/customer-priya.svg",
    },
  });

  // 2. Seeded Local Plumbers
  const rajeshUser = await prisma.user.create({
    data: {
      name: "Rajesh Sharma",
      email: "rajesh@mistrify.app",
      phone: "+91 99001 23456",
      passwordHash,
      role: "PROVIDER",
      locality: "Koramangala",
      address: "12, 6th Cross, Koramangala 4th Block, Bengaluru",
      avatarUrl: "/avatars/rajesh.svg",
      providerProfile: {
        create: {
          category: "plumbing",
          specialization: "Leak Repair, Taps & Bathroom Fittings",
          experienceYears: 8,
          skills: JSON.stringify([
            "Tap & Faucet Repair",
            "Pipe Leak Detection",
            "Bathroom Fittings",
            "Drain Unclogging",
          ]),
          about:
            "8 years resolving residential plumbing issues across Koramangala apartments and independent homes. Clean work and transparent diagnostics.",
          workingArea: "Koramangala",
          serviceAddress: "Koramangala 1st to 8th Block, Ejipura",
          workingDays: JSON.stringify(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]),
          workingHoursStart: "09:00",
          workingHoursEnd: "19:00",
          availableSlots: JSON.stringify(["09-11", "11-13", "13-15", "15-17", "17-19"]),
          isOnline: true,
          isVerified: true,
          isDemoSeed: true,
          latitude: 12.9362,
          longitude: 77.6261,
          completedJobs: 2,
          rating: 4.9,
          reviewCount: 2,
        },
      },
    },
    include: { providerProfile: true },
  });

  const sureshUser = await prisma.user.create({
    data: {
      name: "Suresh Nair",
      email: "suresh@mistrify.app",
      phone: "+91 99002 34567",
      passwordHash,
      role: "PROVIDER",
      locality: "Koramangala",
      address: "44, 1st Main, Koramangala 6th Block, Bengaluru",
      avatarUrl: "/avatars/suresh.svg",
      providerProfile: {
        create: {
          category: "plumbing",
          specialization: "Blocked Drains & Water Pressure Specialist",
          experienceYears: 5,
          skills: JSON.stringify([
            "Drain Unclogging",
            "Water Pump & Pressure",
            "Overhead Tank Plumbing",
          ]),
          about:
            "Specialized in stubborn kitchen/bathroom drain blockages, pressure boosters, and overhead tank valve servicing.",
          workingArea: "Koramangala",
          serviceAddress: "Koramangala & Adugodi",
          workingDays: JSON.stringify(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]),
          workingHoursStart: "09:00",
          workingHoursEnd: "19:00",
          availableSlots: JSON.stringify(["09-11", "11-13", "15-17", "17-19"]),
          isOnline: true,
          isVerified: true,
          isDemoSeed: true,
          latitude: 12.9391,
          longitude: 77.6212,
          completedJobs: 1,
          rating: 4.7,
          reviewCount: 1,
        },
      },
    },
    include: { providerProfile: true },
  });

  const vikramUser = await prisma.user.create({
    data: {
      name: "Vikram Gowda",
      email: "vikram@mistrify.app",
      phone: "+91 99003 45678",
      passwordHash,
      role: "PROVIDER",
      locality: "Indiranagar",
      address: "7, 100 Feet Road, Indiranagar, Bengaluru",
      avatarUrl: "/avatars/vikram.svg",
      providerProfile: {
        create: {
          category: "plumbing",
          specialization: "Concealed Pipe & Sanitary Installations",
          experienceYears: 11,
          skills: JSON.stringify([
            "Pipe Leak Detection",
            "Bathroom Fittings",
            "Tap & Faucet Repair",
          ]),
          about:
            "Senior residential plumber handling concealed wall line leaks, mixer valves, and full bathroom fixture upgrades.",
          workingArea: "Indiranagar",
          serviceAddress: "Indiranagar, Domlur & Ulsoor",
          workingDays: JSON.stringify(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]),
          workingHoursStart: "11:00",
          workingHoursEnd: "17:00",
          availableSlots: JSON.stringify(["11-13", "13-15", "15-17"]),
          isOnline: true,
          isVerified: false,
          isDemoSeed: true,
          latitude: 12.9762,
          longitude: 77.6415,
          completedJobs: 1,
          rating: 4.5,
          reviewCount: 1,
        },
      },
    },
    include: { providerProfile: true },
  });

  // 3. Seeded Local Electricians
  const karthikUser = await prisma.user.create({
    data: {
      name: "Karthik Rao",
      email: "karthik@mistrify.app",
      phone: "+91 99004 56789",
      passwordHash,
      role: "PROVIDER",
      locality: "Koramangala",
      address: "29, 5th Block, Koramangala, Bengaluru",
      avatarUrl: "/avatars/karthik.svg",
      providerProfile: {
        create: {
          category: "electrical",
          specialization: "Power Diagnostics, MCB & Switchboards",
          experienceYears: 7,
          skills: JSON.stringify([
            "MCB & Power Diagnostics",
            "Switchboard & Sockets",
            "Ceiling & Exhaust Fans",
            "LED & Fixture Mounting",
          ]),
          about:
            "Licensed technician for residential fault finding, tripping MCBs, burnt sockets, and ceiling fan installations.",
          workingArea: "Koramangala",
          serviceAddress: "Koramangala & BTM 1st Stage",
          workingDays: JSON.stringify(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]),
          workingHoursStart: "09:00",
          workingHoursEnd: "19:00",
          availableSlots: JSON.stringify(["09-11", "11-13", "13-15", "15-17", "17-19"]),
          isOnline: true,
          isVerified: true,
          isDemoSeed: true,
          latitude: 12.9341,
          longitude: 77.6198,
          completedJobs: 2,
          rating: 4.8,
          reviewCount: 2,
        },
      },
    },
    include: { providerProfile: true },
  });

  const manojUser = await prisma.user.create({
    data: {
      name: "Manoj Verma",
      email: "manoj@mistrify.app",
      phone: "+91 99005 67890",
      passwordHash,
      role: "PROVIDER",
      locality: "Koramangala",
      address: "81, 8th Block, Koramangala, Bengaluru",
      avatarUrl: "/avatars/manoj.svg",
      providerProfile: {
        create: {
          category: "electrical",
          specialization: "Fans, Lighting & Home Wiring",
          experienceYears: 4,
          skills: JSON.stringify([
            "Ceiling & Exhaust Fans",
            "LED & Fixture Mounting",
            "Home Rewiring",
          ]),
          about:
            "Quick turnaround for ceiling fan repairs, LED lighting setups, and bedroom switchboard replacements.",
          workingArea: "Koramangala",
          serviceAddress: "Koramangala 7th & 8th Block",
          workingDays: JSON.stringify(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]),
          workingHoursStart: "09:00",
          workingHoursEnd: "19:00",
          availableSlots: JSON.stringify(["09-11", "13-15", "17-19"]),
          isOnline: true,
          isVerified: false,
          isDemoSeed: true,
          latitude: 12.9385,
          longitude: 77.6285,
          completedJobs: 1,
          rating: 4.6,
          reviewCount: 1,
        },
      },
    },
    include: { providerProfile: true },
  });

  const deepakUser = await prisma.user.create({
    data: {
      name: "Deepak Kulkarni",
      email: "deepak@mistrify.app",
      phone: "+91 99006 78901",
      passwordHash,
      role: "PROVIDER",
      locality: "HSR Layout",
      address: "105, Sector 2, HSR Layout, Bengaluru",
      avatarUrl: "/avatars/deepak.svg",
      providerProfile: {
        create: {
          category: "electrical",
          specialization: "Inverter, Earthing & Heavy Appliances",
          experienceYears: 9,
          skills: JSON.stringify([
            "Inverter & Earthing Check",
            "MCB & Power Diagnostics",
            "Home Rewiring",
          ]),
          about:
            "Experienced home electrician focusing on safe earthing, inverter wiring, and phase load balancing.",
          workingArea: "HSR Layout",
          serviceAddress: "HSR Layout Sectors 1–4 & Koramangala",
          workingDays: JSON.stringify(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]),
          workingHoursStart: "09:00",
          workingHoursEnd: "19:00",
          availableSlots: JSON.stringify(["09-11", "11-13", "15-17", "17-19"]),
          isOnline: true,
          isVerified: true,
          isDemoSeed: true,
          latitude: 12.9128,
          longitude: 77.6382,
          completedJobs: 1,
          rating: 5.0,
          reviewCount: 1,
        },
      },
    },
    include: { providerProfile: true },
  });

  // 4. Seeded Completed Bookings + Authentic Reviews (so ratings/completed jobs match DB rows)
  const completed1 = await prisma.booking.create({
    data: {
      bookingCode: "MST-1042",
      customerId: customer.id,
      providerId: rajeshUser.providerProfile!.id,
      category: "plumbing",
      problemTitle: "Leaking tap",
      problemDescription: "Kitchen sink mixer tap was dripping continuously even when fully closed.",
      scheduledDate: formatDateOffset(-5),
      timeSlot: "09-11",
      timeSlotLabel: "9 AM – 11 AM",
      locality: "Koramangala",
      serviceAddress: customer.address!,
      status: "COMPLETED",
      acceptedAt: new Date(Date.now() - 5 * 86400000),
      completedAt: new Date(Date.now() - 5 * 86400000 + 3600000),
    },
  });

  await prisma.review.create({
    data: {
      bookingId: completed1.id,
      customerId: customer.id,
      providerId: rajeshUser.providerProfile!.id,
      rating: 5,
      comment: "Arrived on time, replaced the ceramic cartridge neatly, and left the sink spotless.",
      tags: JSON.stringify(["On-time arrival", "Quality of work", "Professional behaviour"]),
    },
  });

  const completed2 = await prisma.booking.create({
    data: {
      bookingCode: "MST-1038",
      customerId: customer2.id,
      providerId: rajeshUser.providerProfile!.id,
      category: "plumbing",
      problemTitle: "Bathroom fitting",
      problemDescription: "Need replacement of handheld shower hose and wall bracket.",
      scheduledDate: formatDateOffset(-8),
      timeSlot: "11-13",
      timeSlotLabel: "11 AM – 1 PM",
      locality: "Koramangala",
      serviceAddress: customer2.address!,
      status: "COMPLETED",
      acceptedAt: new Date(Date.now() - 8 * 86400000),
      completedAt: new Date(Date.now() - 8 * 86400000 + 3600000),
    },
  });

  await prisma.review.create({
    data: {
      bookingId: completed2.id,
      customerId: customer2.id,
      providerId: rajeshUser.providerProfile!.id,
      rating: 5,
      comment: "Very polite and explained everything clearly before fixing.",
      tags: JSON.stringify(["Professional behaviour", "Value for money"]),
    },
  });

  const completed3 = await prisma.booking.create({
    data: {
      bookingCode: "MST-1029",
      customerId: customer.id,
      providerId: karthikUser.providerProfile!.id,
      category: "electrical",
      problemTitle: "Switchboard issue",
      problemDescription: "Living room 16A socket sparking when plugging in kettle.",
      scheduledDate: formatDateOffset(-3),
      timeSlot: "15-17",
      timeSlotLabel: "3 PM – 5 PM",
      locality: "Koramangala",
      serviceAddress: customer.address!,
      status: "COMPLETED",
      acceptedAt: new Date(Date.now() - 3 * 86400000),
      completedAt: new Date(Date.now() - 3 * 86400000 + 3600000),
    },
  });

  await prisma.review.create({
    data: {
      bookingId: completed3.id,
      customerId: customer.id,
      providerId: karthikUser.providerProfile!.id,
      rating: 5,
      comment: "Found a loose neutral wire right away and replaced the socket safely.",
      tags: JSON.stringify(["Quality of work", "On-time arrival"]),
    },
  });

  // Additional authentic reviews for other seeded pros
  const completed4 = await prisma.booking.create({
    data: {
      bookingCode: "MST-1017",
      customerId: customer2.id,
      providerId: sureshUser.providerProfile!.id,
      category: "plumbing",
      problemTitle: "Blocked drain",
      problemDescription: "Balcony floor trap draining very slowly after rain.",
      scheduledDate: formatDateOffset(-10),
      timeSlot: "15-17",
      timeSlotLabel: "3 PM – 5 PM",
      locality: "Koramangala",
      serviceAddress: customer2.address!,
      status: "COMPLETED",
      acceptedAt: new Date(Date.now() - 10 * 86400000),
      completedAt: new Date(Date.now() - 10 * 86400000 + 3600000),
    },
  });

  await prisma.review.create({
    data: {
      bookingId: completed4.id,
      customerId: customer2.id,
      providerId: sureshUser.providerProfile!.id,
      rating: 5,
      comment: "Cleared the blockage quickly without making a mess.",
      tags: JSON.stringify(["Quality of work"]),
    },
  });

  const completed5 = await prisma.booking.create({
    data: {
      bookingCode: "MST-1012",
      customerId: customer2.id,
      providerId: vikramUser.providerProfile!.id,
      category: "plumbing",
      problemTitle: "Pipe leakage",
      problemDescription: "Minor seepage near bathroom angle valve.",
      scheduledDate: formatDateOffset(-12),
      timeSlot: "11-13",
      timeSlotLabel: "11 AM – 1 PM",
      locality: "Indiranagar",
      serviceAddress: customer2.address!,
      status: "COMPLETED",
      acceptedAt: new Date(Date.now() - 12 * 86400000),
      completedAt: new Date(Date.now() - 12 * 86400000 + 3600000),
    },
  });

  await prisma.review.create({
    data: {
      bookingId: completed5.id,
      customerId: customer2.id,
      providerId: vikramUser.providerProfile!.id,
      rating: 4,
      comment: "Fixed the valve seal properly. Slightly delayed by 15 mins.",
      tags: JSON.stringify(["Quality of work", "Value for money"]),
    },
  });

  const completed6 = await prisma.booking.create({
    data: {
      bookingCode: "MST-1009",
      customerId: customer2.id,
      providerId: karthikUser.providerProfile!.id,
      category: "electrical",
      problemTitle: "Fan repair",
      problemDescription: "Bedroom ceiling fan making humming sound at low speed.",
      scheduledDate: formatDateOffset(-14),
      timeSlot: "11-13",
      timeSlotLabel: "11 AM – 1 PM",
      locality: "Koramangala",
      serviceAddress: customer2.address!,
      status: "COMPLETED",
      acceptedAt: new Date(Date.now() - 14 * 86400000),
      completedAt: new Date(Date.now() - 14 * 86400000 + 3600000),
    },
  });

  await prisma.review.create({
    data: {
      bookingId: completed6.id,
      customerId: customer2.id,
      providerId: karthikUser.providerProfile!.id,
      rating: 5,
      comment: "Replaced the fan capacitor in 20 minutes. Works silently now.",
      tags: JSON.stringify(["On-time arrival", "Value for money"]),
    },
  });

  const completed7 = await prisma.booking.create({
    data: {
      bookingCode: "MST-1005",
      customerId: customer2.id,
      providerId: manojUser.providerProfile!.id,
      category: "electrical",
      problemTitle: "Light installation",
      problemDescription: "Install 2 LED tube lights in study room.",
      scheduledDate: formatDateOffset(-15),
      timeSlot: "13-15",
      timeSlotLabel: "1 PM – 3 PM",
      locality: "Koramangala",
      serviceAddress: customer2.address!,
      status: "COMPLETED",
      acceptedAt: new Date(Date.now() - 15 * 86400000),
      completedAt: new Date(Date.now() - 15 * 86400000 + 3600000),
    },
  });

  await prisma.review.create({
    data: {
      bookingId: completed7.id,
      customerId: customer2.id,
      providerId: manojUser.providerProfile!.id,
      rating: 5,
      comment: "Clean drilling and alignment. Very courteous.",
      tags: JSON.stringify(["Professional behaviour"]),
    },
  });

  const completed8 = await prisma.booking.create({
    data: {
      bookingCode: "MST-1002",
      customerId: customer2.id,
      providerId: deepakUser.providerProfile!.id,
      category: "electrical",
      problemTitle: "Power failure",
      problemDescription: "Main MCB tripping whenever geyser is turned on.",
      scheduledDate: formatDateOffset(-18),
      timeSlot: "09-11",
      timeSlotLabel: "9 AM – 11 AM",
      locality: "HSR Layout",
      serviceAddress: "54, 14th Main, HSR Layout Sector 2, Bengaluru",
      status: "COMPLETED",
      acceptedAt: new Date(Date.now() - 18 * 86400000),
      completedAt: new Date(Date.now() - 18 * 86400000 + 3600000),
    },
  });

  await prisma.review.create({
    data: {
      bookingId: completed8.id,
      customerId: customer2.id,
      providerId: deepakUser.providerProfile!.id,
      rating: 5,
      comment: "Very knowledgeable about load calculation and MCB ratings.",
      tags: JSON.stringify(["Quality of work", "Professional behaviour"]),
    },
  });

  // Recalculate exact ratings & job counts from real rows
  const allProviders = await prisma.providerProfile.findMany();
  for (const p of allProviders) {
    const reviews = await prisma.review.findMany({ where: { providerId: p.id } });
    const completedCount = await prisma.booking.count({
      where: { providerId: p.id, status: "COMPLETED" },
    });
    const avg =
      reviews.length > 0
        ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
        : null;
    await prisma.providerProfile.update({
      where: { id: p.id },
      data: {
        completedJobs: completedCount,
        reviewCount: reviews.length,
        rating: avg,
      },
    });
  }

  // 5. One live PENDING request for Rajesh Sharma from Priya so Provider Dashboard immediately has an incoming request
  const pendingBooking = await prisma.booking.create({
    data: {
      bookingCode: "MST-2091",
      customerId: customer2.id,
      providerId: rajeshUser.providerProfile!.id,
      category: "plumbing",
      problemTitle: "Pipe leakage",
      problemDescription: "Under-sink flexible supply pipe is dripping slowly when water runs.",
      scheduledDate: formatDateOffset(1),
      timeSlot: "11-13",
      timeSlotLabel: "11 AM – 1 PM",
      locality: "Koramangala",
      serviceAddress: "24, 3rd Cross, Koramangala 5th Block, Bengaluru",
      status: "PENDING",
    },
  });

  await prisma.notification.create({
    data: {
      userId: rajeshUser.id,
      title: "New Plumbing Request",
      message: "Priya Menon requested Pipe leakage repair for tomorrow (11 AM – 1 PM).",
      type: "BOOKING_NEW",
      bookingId: pendingBooking.id,
    },
  });

  await prisma.notification.create({
    data: {
      userId: customer.id,
      title: "Welcome to Mistrify",
      message: "Find reliable local plumbers and electricians near Koramangala.",
      type: "BOOKING_COMPLETED",
      bookingId: completed3.id,
    },
  });

  console.log("Seeded Mistrify database successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
