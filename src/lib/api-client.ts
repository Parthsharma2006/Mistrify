import type { BookingItem, NotificationItem, ProviderSummary } from "@/types";

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data as T;
}

export const apiClient = {
  async listProviders(params?: {
    category?: string;
    locality?: string;
    date?: string;
    timeSlot?: string;
    minRating?: number;
    minExp?: number;
    onlyAvailable?: boolean;
  }): Promise<ProviderSummary[]> {
    const qs = new URLSearchParams();
    if (params?.category) qs.set("category", params.category);
    if (params?.locality) qs.set("locality", params.locality);
    if (params?.date) qs.set("date", params.date);
    if (params?.timeSlot) qs.set("timeSlot", params.timeSlot);
    if (params?.minRating) qs.set("minRating", String(params.minRating));
    if (params?.minExp) qs.set("minExp", String(params.minExp));
    if (params?.onlyAvailable) qs.set("onlyAvailable", "true");
    const data = await apiFetch<{ providers: ProviderSummary[] }>(
      `/api/providers?${qs.toString()}`
    );
    return data.providers;
  },

  async getProvider(
    id: string,
    params?: { locality?: string; date?: string; timeSlot?: string }
  ): Promise<ProviderSummary> {
    const qs = new URLSearchParams();
    if (params?.locality) qs.set("locality", params.locality);
    if (params?.date) qs.set("date", params.date);
    if (params?.timeSlot) qs.set("timeSlot", params.timeSlot);
    const data = await apiFetch<{ provider: ProviderSummary }>(
      `/api/providers/${id}?${qs.toString()}`
    );
    return data.provider;
  },

  async getAvailability(params: {
    category: string;
    locality?: string;
    date: string;
  }) {
    const qs = new URLSearchParams({
      category: params.category,
      date: params.date,
    });
    if (params.locality) qs.set("locality", params.locality);
    return apiFetch<{
      date: string;
      dayAbbrev: string;
      localityScope: string;
      usesDemoProviders: boolean;
      slots: Array<{
        id: string;
        label: string;
        period: "Morning" | "Afternoon" | "Evening";
        startHour: number;
        available: boolean;
        availableProviderCount: number;
        isPastToday: boolean;
      }>;
    }>(`/api/availability?${qs.toString()}`);
  },

  async listBookings(scope?: "customer" | "provider"): Promise<BookingItem[]> {
    const qs = scope ? `?scope=${scope}` : "";
    const data = await apiFetch<{ bookings: BookingItem[] }>(`/api/bookings${qs}`);
    return data.bookings;
  },

  async getBooking(id: string): Promise<BookingItem> {
    const data = await apiFetch<{ booking: BookingItem }>(`/api/bookings/${id}`);
    return data.booking;
  },

  async createBooking(payload: {
    category: string;
    problemTitle: string;
    problemDescription: string;
    imageUrl?: string | null;
    scheduledDate: string;
    timeSlot: string;
    providerId: string;
    locality: string;
    serviceAddress: string;
  }): Promise<BookingItem> {
    const data = await apiFetch<{ booking: BookingItem }>("/api/bookings", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return data.booking;
  },

  async updateBookingStatus(
    id: string,
    action: "ACCEPT" | "DECLINE" | "COMPLETE" | "CANCEL",
    reason?: string
  ) {
    return apiFetch<{ booking: BookingItem; reassignedTo?: string | null }>(
      `/api/bookings/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify({ action, reason }),
      }
    );
  },

  async submitReview(payload: {
    bookingId: string;
    rating: number;
    comment: string;
    tags: string[];
  }) {
    return apiFetch<{ review: { id: string } }>("/api/reviews", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getNotifications() {
    return apiFetch<{ notifications: NotificationItem[]; unreadCount: number }>(
      "/api/notifications"
    );
  },

  async markNotificationsRead() {
    return apiFetch<{ ok: boolean }>("/api/notifications", { method: "PATCH" });
  },

  async getCustomerMe() {
    return apiFetch<{
      user: {
        id: string;
        name: string;
        email: string;
        phone: string | null;
        role: string;
        locality: string | null;
        address: string | null;
        avatarUrl: string | null;
      };
    }>("/api/customer/me");
  },

  async updateCustomerMe(payload: {
    name?: string;
    phone?: string;
    locality?: string;
    address?: string;
    avatarUrl?: string | null;
  }) {
    return apiFetch<{ user: Record<string, unknown> }>("/api/customer/me", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  async uploadImage(
    dataUrl: string,
    folder: "avatars" | "issues" | "general" = "general"
  ): Promise<string> {
    const res = await apiFetch<{ url: string }>("/api/upload", {
      method: "POST",
      body: JSON.stringify({ dataUrl, folder }),
    });
    return res.url;
  },

  async getProviderMe() {
    return apiFetch<{
      user: {
        id: string;
        name: string;
        email: string;
        phone: string | null;
        avatarUrl: string | null;
        locality: string | null;
        role: string;
      };
      provider:
        | (ProviderSummary & {
            completion: { percentage: number; missing: string[] };
          })
        | null;
    }>("/api/providers/me");
  },

  async updateProviderMe(payload: Record<string, unknown>) {
    return apiFetch<{ ok: boolean }>("/api/providers/me", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
};
