export type UserRole = "CUSTOMER" | "PROVIDER";
export type ServiceCategorySlug = "plumbing" | "electrical";
export type BookingStatus = "PENDING" | "ACCEPTED" | "COMPLETED" | "CANCELLED" | "DECLINED";

export interface ServiceProblemOption {
  id: string;
  title: string;
  subtitle: string;
  isOther?: boolean;
}

export interface ServiceCategoryInfo {
  slug: ServiceCategorySlug | string;
  name: string;
  shortDesc: string;
  active: boolean;
  badge?: string;
  problems?: ServiceProblemOption[];
}

export interface TimeSlotOption {
  id: string;
  label: string;
  period: "Morning" | "Afternoon" | "Evening";
  startHour: number;
}

export interface ProviderSummary {
  id: string;
  userId: string;
  name: string;
  phone?: string | null;
  avatarUrl?: string | null;
  category: ServiceCategorySlug | string;
  specialization: string;
  experienceYears: number;
  skills: string[];
  about: string;
  workingArea: string;
  serviceAddress: string;
  workingDays: string[];
  workingHoursStart: string;
  workingHoursEnd: string;
  availableSlots: string[];
  isOnline: boolean;
  isVerified: boolean;
  isDemoSeed: boolean;
  latitude?: number | null;
  longitude?: number | null;
  distanceKm?: number | null;
  completedJobs: number;
  rating: number | null;
  reviewCount: number;
  isAvailableForSelectedSlot?: boolean;
  reviews?: ReviewItem[];
}

export interface ReviewItem {
  id: string;
  bookingId: string;
  customerName: string;
  customerAvatar?: string | null;
  rating: number;
  comment: string;
  tags: string[];
  createdAt: string;
}

export interface BookingItem {
  id: string;
  bookingCode: string;
  customerId: string;
  customerName: string;
  customerPhone?: string | null;
  providerId?: string | null;
  provider?: {
    id: string;
    name: string;
    phone?: string | null;
    avatarUrl?: string | null;
    specialization: string;
    experienceYears: number;
    rating: number | null;
    isVerified: boolean;
    workingArea: string;
  } | null;
  category: ServiceCategorySlug | string;
  problemTitle: string;
  problemDescription: string;
  imageUrl?: string | null;
  scheduledDate: string;
  timeSlot: string;
  timeSlotLabel: string;
  locality: string;
  serviceAddress: string;
  status: BookingStatus;
  reassignedFromProviderName?: string | null;
  statusNote?: string | null;
  acceptedAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  createdAt: string;
  review?: ReviewItem | null;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  bookingId?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface BookingDraft {
  category: ServiceCategorySlug;
  problemTitle: string;
  problemDescription: string;
  imageUrl?: string | null;
  scheduledDate?: string;
  timeSlot?: string;
  timeSlotLabel?: string;
  providerId?: string;
  locality?: string;
  serviceAddress?: string;
}
