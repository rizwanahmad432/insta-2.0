"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface SidebarNavItemProps {
  icon: React.ElementType;
  activeIcon?: React.ElementType;
  label: string;
  href: string;
  badge?: number;
  isActive?: boolean;
  onClick?: () => void;
}

export const SidebarNavItem: React.FC<SidebarNavItemProps> = ({
  icon: Icon,
  activeIcon: ActiveIcon,
  label,
  href,
  badge,
  isActive = false,
  onClick,
}) => {
  const IconComponent = isActive && ActiveIcon ? ActiveIcon : Icon;

  const content = (
    <div
      className={cn(
        "group relative flex items-center gap-3.5 rounded-xl px-3 py-2 mx-2 transition-colors duration-200 cursor-pointer select-none",
        isActive
          ? "bg-muted text-foreground font-semibold"
          : "text-muted-foreground hover:bg-muted hover:text-foreground font-normal"
      )}
    >
      <div className="relative flex items-center justify-center shrink-0">
        <IconComponent
          className={cn(
            "h-5 w-5 transition-transform duration-200 group-hover:scale-105",
            isActive ? "stroke-[2.5]" : "stroke-[1.75]"
          )}
        />
        {badge !== undefined && badge > 0 && (
          <span className="absolute -top-1.5 -right-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
            {badge > 99 ? "99+" : badge}
          </span>
        )}
      </div>

      <span
        className={cn(
          "hidden lg:inline text-sm tracking-tight truncate",
          isActive ? "font-semibold" : "font-normal"
        )}
      >
        {label}
      </span>
    </div>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="w-full focus:outline-none mb-0.5 block">
        {content}
      </button>
    );
  }

  return (
    <Link href={href} className="w-full focus:outline-none block mb-0.5">
      {content}
    </Link>
  );
};
