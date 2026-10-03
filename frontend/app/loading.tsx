import React from "react";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background text-foreground select-none">
      {/* Central Animated Instagram Brand Icon */}
      <div className="relative flex items-center justify-center">
        {/* Outer Pulsing Glow */}
        <div className="absolute w-24 h-24 rounded-3xl bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] blur-xl opacity-40 animate-pulse pointer-events-none" />

        {/* Brand Icon Box */}
        <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#F09433] via-[#DC2743] to-[#BC1888] p-1 shadow-xl animate-pulse">
          <div className="w-full h-full rounded-[14px] bg-card flex items-center justify-center p-3">
            <svg
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-full text-foreground"
            >
              <rect
                x="15"
                y="15"
                width="70"
                height="70"
                rx="20"
                stroke="currentColor"
                strokeWidth="7"
              />
              <circle
                cx="50"
                cy="50"
                r="18"
                stroke="currentColor"
                strokeWidth="7"
              />
              <circle cx="72" cy="28" r="4.5" fill="currentColor" />
            </svg>
          </div>
        </div>
      </div>

      {/* Subtle Brand Tagline */}
      <div className="mt-8 flex flex-col items-center gap-1">
        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          from
        </span>
        <span className="text-sm font-bold tracking-wide bg-gradient-to-r from-[#F09433] via-[#DC2743] to-[#BC1888] bg-clip-text text-transparent">
          Instagram 2.0
        </span>
      </div>
    </div>
  );
}
