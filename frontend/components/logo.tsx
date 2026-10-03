import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  size = "md",
  className,
  showText = true,
}) => {
  const iconSizes = {
    sm: "w-7 h-7",
    md: "w-9 h-9",
    lg: "w-12 h-12",
  };

  const textSizes = {
    sm: "text-xl",
    md: "text-2xl",
    lg: "text-4xl",
  };

  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-2.5 transition-transform duration-300 hover:scale-[1.02] select-none",
        className
      )}
    >
      <div
        className={cn(
          "relative flex items-center justify-center rounded-2xl bg-brand-gradient p-2 text-white shadow-md shadow-pink-500/25 transition-all duration-300 group-hover:shadow-pink-500/40 group-hover:rotate-3",
          iconSizes[size]
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-full h-full stroke-white transition-transform duration-300 group-hover:scale-110"
        >
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" strokeWidth="2.5" />
        </svg>
      </div>
      {showText && (
        <span
          className={cn(
            "font-extrabold tracking-tight font-display bg-brand-gradient bg-clip-text text-transparent",
            textSizes[size]
          )}
        >
          InstaClone
        </span>
      )}
    </Link>
  );
};
