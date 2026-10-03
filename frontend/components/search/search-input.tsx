"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, X, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDebounce } from "@/lib/use-debounce";
import { cn } from "@/lib/utils";

interface SearchInputProps {
  value: string;
  onChange: (val: string) => void;
  onDebouncedChange: (val: string) => void;
  onSelectRecent?: (term: string) => void;
  placeholder?: string;
  className?: string;
}

const STORAGE_KEY = "recent-searches";
const MAX_RECENT = 8;

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  onDebouncedChange,
  onSelectRecent,
  placeholder = "Search users, posts, hashtags...",
  className,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const debouncedValue = useDebounce(value, 350);

  // Sync debounced value to parent
  useEffect(() => {
    onDebouncedChange(debouncedValue);
  }, [debouncedValue, onDebouncedChange]);

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setRecentSearches(JSON.parse(stored));
      }
    } catch {}
  }, []);

  // Save term to recent searches
  const saveRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    try {
      const updated = [
        trimmed,
        ...recentSearches.filter((t) => t.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, MAX_RECENT);
      setRecentSearches(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  const removeRecentSearch = (term: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const updated = recentSearches.filter((t) => t !== term);
      setRecentSearches(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  const clearAllRecent = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setRecentSearches([]);
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && value.trim()) {
      saveRecentSearch(value.trim());
      setIsFocused(false);
    }
  };

  return (
    <div ref={containerRef} className={cn("relative mb-6", className)}>
      <Search
        className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
        size={18}
      />

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="w-full h-12 pl-12 pr-10 rounded-2xl bg-muted border border-input text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200"
      />

      {/* Clear Button */}
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange("");
            onDebouncedChange("");
          }}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Clear search"
        >
          <X size={16} />
        </button>
      )}

      {/* Recent Searches Dropdown (when focused and no query typed) */}
      <AnimatePresence>
        {isFocused && !value && recentSearches.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 z-50 rounded-2xl border border-border bg-card p-2 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between px-3 py-1.5 mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Recent Searches
              </span>
              <button
                type="button"
                onClick={clearAllRecent}
                className="text-xs font-semibold text-primary hover:opacity-80 transition-opacity cursor-pointer"
              >
                Clear all
              </button>
            </div>

            <div className="space-y-0.5">
              {recentSearches.map((term) => (
                <div
                  key={term}
                  onClick={() => {
                    onChange(term);
                    onDebouncedChange(term);
                    setIsFocused(false);
                    onSelectRecent?.(term);
                  }}
                  className="flex items-center justify-between px-3 py-2 rounded-xl text-sm text-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Clock size={14} className="text-muted-foreground shrink-0" />
                    <span className="truncate">{term}</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => removeRecentSearch(term, e)}
                    className="p-1 text-muted-foreground hover:text-foreground transition-colors rounded-full"
                    aria-label={`Remove ${term}`}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
