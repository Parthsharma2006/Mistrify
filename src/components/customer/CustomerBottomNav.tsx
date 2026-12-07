"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck2, Home, User } from "lucide-react";

const CUSTOMER_TABS = [
  { href: "/customer", label: "Home", icon: Home, exact: true },
  { href: "/customer/bookings", label: "My Bookings", icon: CalendarCheck2, exact: false },
  { href: "/customer/profile", label: "Profile", icon: User, exact: false },
];

export function CustomerBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Customer Navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-40 bg-white/92 backdrop-blur-xl border-t border-black/[0.06] shadow-nav safe-nav-bottom pt-2 px-4"
    >
      <div className="grid grid-cols-3 gap-2">
        {CUSTOMER_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.exact
            ? pathname === tab.href
            : pathname.startsWith(tab.href);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-2xl transition-all duration-150 ${
                isActive
                  ? "text-[#5925DC]"
                  : "text-[#7B7890] hover:text-[#111022]"
              }`}
            >
              <div
                className={`px-4 py-1.5 rounded-full transition-all ${
                  isActive ? "bg-[#5925DC]/10" : "bg-transparent"
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-transform ${
                    isActive ? "stroke-[2.3]" : "stroke-[1.8]"
                  }`}
                />
              </div>
              <span
                className={`text-[11px] mt-0.5 tracking-tight ${
                  isActive ? "font-bold text-[#4519BE]" : "font-medium"
                }`}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
