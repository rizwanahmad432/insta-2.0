"use client";

import React from "react";
import { motion } from "framer-motion";
import { SearchTabType } from "@/hooks/use-search";
import { cn } from "@/lib/utils";

interface SearchTabsProps {
  activeTab: SearchTabType;
  onTabChange: (tab: SearchTabType) => void;
  className?: string;
}

const TABS: { key: SearchTabType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "users", label: "Users" },
  { key: "posts", label: "Posts" },
  { key: "hashtags", label: "Hashtags" },
  { key: "reels", label: "Reels" },
];

export const SearchTabs: React.FC<SearchTabsProps> = ({
  activeTab,
  onTabChange,
  className,
}) => {
  return (
    <div className={cn("w-full border-b border-border mb-4", className)}>
      <div className="flex w-full items-center justify-between">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => onTabChange(tab.key)}
              className={cn(
                "relative flex-1 py-3 text-sm transition-colors cursor-pointer text-center",
                isActive
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>{tab.label}</span>

              {/* Active Tab Gradient Underline */}
              {isActive && (
                <motion.div
                  layoutId="search-tab-indicator"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-pink-500 to-purple-600"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
