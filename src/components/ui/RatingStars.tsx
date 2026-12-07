"use client";

import React from "react";
import { Star } from "lucide-react";

interface RatingStarsProps {
  value: number;
  onChange?: (val: number) => void;
  size?: "sm" | "md" | "lg";
}

export function RatingStars({
  value,
  onChange,
  size = "md",
}: RatingStarsProps) {
  const iconSize =
    size === "lg" ? "w-8 h-8" : size === "sm" ? "w-3.5 h-3.5" : "w-5 h-5";

  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        if (onChange) {
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
              className="p-1 transition-transform active:scale-90 cursor-pointer"
            >
              <Star
                className={`${iconSize} ${
                  filled
                    ? "fill-[#F59E0B] text-[#F59E0B]"
                    : "fill-transparent text-[#D3CEE6]"
                }`}
              />
            </button>
          );
        }
        return (
          <Star
            key={star}
            className={`${iconSize} ${
              filled
                ? "fill-[#F59E0B] text-[#F59E0B]"
                : "fill-transparent text-[#D3CEE6]"
            }`}
          />
        );
      })}
    </div>
  );
}
