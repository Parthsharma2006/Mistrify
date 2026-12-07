import React from "react";

export function HeroIllustration() {
  return (
    <div className="relative w-full max-w-[350px] mx-auto select-none">
      {/* Premium dark-obsidian showcase card with subtle glass accents */}
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#16122E] via-[#261957] to-[#461DC4] p-5 text-white shadow-[0_24px_48px_-14px_rgba(38,25,87,0.45)] ring-1 ring-white/10">
        {/* Soft specular aura */}
        <div className="absolute -right-10 -top-12 w-40 h-40 rounded-full bg-[#8B5CF6]/30 blur-2xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-12 w-36 h-36 rounded-full bg-[#0E9F6E]/20 blur-2xl pointer-events-none" />

        <div className="relative flex items-center justify-between mb-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-white/95">
            <span className="w-2 h-2 rounded-full bg-[#12B07A]" />
            Verified Local Masters
          </div>
          <span className="text-[11px] font-medium text-white/70">
            Same-day slots
          </span>
        </div>

        {/* Service Preview Tiles inside Showcase */}
        <div className="relative grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-3.5">
            <div className="w-9 h-9 rounded-xl bg-white text-[#5925DC] flex items-center justify-center mb-2.5 shadow-sm">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2.7s-6 6.7-6 11a6 6 0 0 0 12 0c0-4.3-6-11-6-11Z" />
              </svg>
            </div>
            <p className="font-heading text-sm font-bold text-white">Plumbing</p>
            <p className="text-[11px] text-white/75 mt-0.5">Taps, leaks &amp; drains</p>
          </div>

          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-3.5">
            <div className="w-9 h-9 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center mb-2.5 shadow-sm">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z" />
              </svg>
            </div>
            <p className="font-heading text-sm font-bold text-white">Electrical</p>
            <p className="text-[11px] text-white/75 mt-0.5">Fans, MCB &amp; wiring</p>
          </div>
        </div>

        {/* Bottom Confirmation Strip */}
        <div className="relative mt-3 rounded-2xl bg-white/95 text-[#111022] px-3.5 py-2.5 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-full bg-[#ECFDF5] text-[#0E9F6E] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="m4.5 10.5 3.5 3.5 7.5-7.5" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold truncate">Direct Master Booking</p>
              <p className="text-[10px] text-[#64617A] truncate">No middlemen · Live updates</p>
            </div>
          </div>
          <span className="text-[11px] font-extrabold text-[#5925DC] shrink-0">
            2 min →
          </span>
        </div>
      </div>
    </div>
  );
}
