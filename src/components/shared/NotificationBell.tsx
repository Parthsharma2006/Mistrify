"use client";

import React, { useEffect, useState } from "react";
import { Bell, CheckCircle2, Clock, Sparkles, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import { useAutoRefresh } from "@/lib/use-auto-refresh";
import type { NotificationItem } from "@/types";
import { BottomSheet } from "@/components/ui/BottomSheet";

interface NotificationBellProps {
  role?: "CUSTOMER" | "PROVIDER";
}

export function NotificationBell({ role = "CUSTOMER" }: NotificationBellProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  async function loadNotifications() {
    try {
      const data = await apiClient.getNotifications();
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      // Unauthenticated or transient error
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  useAutoRefresh(loadNotifications, true, 15000);

  async function handleOpen() {
    setOpen(true);
    await loadNotifications();
    if (unreadCount > 0) {
      await apiClient.markNotificationsRead().catch(() => {});
      setUnreadCount(0);
    }
  }

  function handleItemClick(item: NotificationItem) {
    setOpen(false);
    if (!item.bookingId) return;
    if (role === "PROVIDER") {
      if (item.type === "BOOKING_NEW") {
        router.push(`/provider/requests/${item.bookingId}`);
      } else {
        router.push(`/provider/jobs/${item.bookingId}`);
      }
    } else {
      router.push(`/customer/bookings/${item.bookingId}`);
    }
  }

  function renderIcon(type: string) {
    if (type.includes("ACCEPTED") || type.includes("COMPLETED")) {
      return <CheckCircle2 className="w-4 h-4 text-[#16A56A]" />;
    }
    if (type.includes("DECLINED") || type.includes("CANCELLED")) {
      return <XCircle className="w-4 h-4 text-[#DC4545]" />;
    }
    if (type.includes("REVIEW")) {
      return <Sparkles className="w-4 h-4 text-[#F59E0B]" />;
    }
    return <Clock className="w-4 h-4 text-[#5925DC]" />;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Notifications"
        className="relative w-10 h-10 rounded-full bg-white border border-[#ECE9F6] shadow-card flex items-center justify-center text-[#17152B] hover:border-[#5925DC]/30 transition-colors active:scale-95 cursor-pointer"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#DC4545] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-[#F8F7FC]">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Notifications"
        subtitle="Real-time updates on your bookings and requests"
      >
        {notifications.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm font-medium text-[#17152B]">All caught up</p>
            <p className="text-xs text-[#77738B] mt-1">
              Booking confirmations and status updates will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => handleItemClick(n)}
                className={`w-full text-left p-3.5 rounded-2xl border transition-colors flex gap-3 items-start cursor-pointer ${
                  n.isRead
                    ? "bg-[#FAFAFD] border-[#ECE9F6]"
                    : "bg-[#F4F0FE] border-[#5925DC]/20"
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-white border border-[#ECE9F6] flex items-center justify-center shrink-0 mt-0.5">
                  {renderIcon(n.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#17152B] truncate">
                      {n.title}
                    </p>
                    <span className="text-[10px] text-[#77738B] shrink-0">
                      {new Date(n.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>
                  <p className="text-xs text-[#5E5973] mt-0.5 leading-relaxed">
                    {n.message}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </BottomSheet>
    </>
  );
}
