"use client";

import React, { useState } from "react";

interface MasterAvatarProps {
  name: string;
  src?: string | null;
  sizeClass?: string;
  textClass?: string;
  roundedClass?: string;
}

export function MasterAvatar({
  name,
  src,
  sizeClass = "w-14 h-14",
  textClass = "text-lg",
  roundedClass = "rounded-2xl",
}: MasterAvatarProps) {
  const [imgError, setImgError] = useState(false);

  const initials = (name || "M")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setImgError(true)}
        className={`${sizeClass} ${roundedClass} object-cover bg-[#F1EDFD] border border-black/[0.06] shrink-0`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizeClass} ${roundedClass} bg-gradient-to-br from-[#261957] to-[#5925DC] text-white font-heading font-extrabold ${textClass} flex items-center justify-center shrink-0 select-none ring-1 ring-inset ring-white/15`}
    >
      {initials || "M"}
    </div>
  );
}
