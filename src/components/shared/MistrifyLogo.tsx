import React from "react";

interface MistrifyLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  variant?: "default" | "light";
}

export function MistrifyLogo({
  size = "md",
  showTagline = false,
  variant = "default",
}: MistrifyLogoProps) {
  const iconBox =
    size === "lg"
      ? "h-12 w-12 rounded-2xl"
      : size === "sm"
      ? "h-8 w-8 rounded-xl"
      : "h-10 w-10 rounded-xl";
  const textSize =
    size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-xl";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} flex items-center justify-center shrink-0 ${
          variant === "light"
            ? "bg-white text-[#5925DC] shadow-sm"
            : "bg-gradient-to-br from-[#5925DC] to-[#4216A8] text-white shadow-md shadow-[#5925DC]/25"
        }`}
      >
        {/* Hammer-inspired Mistrify geometric emblem */}
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className={size === "lg" ? "w-7 h-7" : size === "sm" ? "w-4.5 h-4.5" : "w-5.5 h-5.5"}
          aria-hidden="true"
        >
          <path
            d="M8.5 9.5L13 5L22.5 14.5L18 19L8.5 9.5Z"
            fill="currentColor"
            fillOpacity="0.95"
          />
          <path
            d="M17.5 14.5L25 22C26.1 23.1 26.1 24.9 25 26C23.9 27.1 22.1 27.1 21 26L13.5 18.5"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.5 11.5L11.5 6.5"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col">
        <span
          className={`font-heading font-extrabold tracking-tight leading-none ${textSize} ${
            variant === "light" ? "text-white" : "text-[#17152B]"
          }`}
        >
          MISTRIFY
        </span>
        {showTagline && (
          <span
            className={`text-[11px] font-medium tracking-wide mt-0.5 ${
              variant === "light" ? "text-white/80" : "text-[#77738B]"
            }`}
          >
            Find. Book. Get It Done.
          </span>
        )}
      </div>
    </div>
  );
}
