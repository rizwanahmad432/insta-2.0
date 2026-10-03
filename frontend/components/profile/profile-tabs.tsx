"use client";

import React from "react";
import { Grid3X3, Clapperboard, Bookmark, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export type ProfileTabType = "posts" | "reels" | "saved" | "tagged";

interface ProfileTabsProps {
  activeTab: ProfileTabType;
  onTabChange: (tab: ProfileTabType) => void;
  isOwnProfile: boolean;
  className?: string;
}

export const ProfileTabs: React.FC<ProfileTabsProps> = ({
  activeTab = "posts",
  onTabChange,
  isOwnProfile,
  className,
}) => {
  const tabs: { key: ProfileTabType; label: string; icon: React.ReactNode; ownOnly?: boolean }[] = [
    {
      key: "posts",
      label: "POSTS",
      icon: <Grid3X3 className="w-3.5 h-3.5" />,
    },
    {
      key: "reels",
      label: "REELS",
      icon: <Clapperboard className="w-3.5 h-3.5" />,
    },
    {
      key: "saved",
      label: "SAVED",
      icon: <Bookmark className="w-3.5 h-3.5" />,
      ownOnly: true,
    },
    {
      key: "tagged",
      label: "TAGGED",
      icon: <UserCheck className="w-3.5 h-3.5" />,
    },
  ];

  const visibleTabs = tabs.filter((tab) => !tab.ownOnly || isOwnProfile);

  return (
    <div className={cn("border-t border-border mt-4 w-full", className)}>
      <div className="flex justify-start items-center">
        {visibleTabs.map((tab, index) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onTabChange(tab.key)}
              className={cn(
                "flex items-center gap-2 py-3 cursor-pointer transition-colors text-xs uppercase tracking-widest border-t-2 -mt-[2px]",
                index === 0 ? "pl-0 pr-6" : "px-6",
                isActive
                  ? "border-foreground text-foreground font-semibold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
