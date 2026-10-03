"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Sparkles, ChevronRight, Clock, X, Search } from "lucide-react";

import api from "@/lib/axios";
import { SearchInput } from "@/components/search/search-input";
import { SearchTabs } from "@/components/search/search-tabs";
import { SearchTabType, useSearch, SearchAllResult, SearchHashtag } from "@/hooks/use-search";
import { UserSearchCard } from "@/components/search/user-search-card";
import { HashtagSearchCard } from "@/components/search/hashtag-search-card";
import { SearchUsersList } from "@/components/search/search-users-list";
import { SearchPostsGrid } from "@/components/search/search-posts-grid";
import { SearchHashtagsList } from "@/components/search/search-hashtags-list";
import { SearchReelsGrid } from "@/components/search/search-reels-grid";
import { ExplorePostTile } from "@/components/explore/explore-post-tile";
import { PostModal } from "@/components/post/post-modal";
import { ExplorePost } from "@/hooks/use-explore";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [activeTab, setActiveTab] = useState<SearchTabType>("all");

  const [selectedPost, setSelectedPost] = useState<ExplorePost | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Search All query
  const {
    data: allData,
    isLoading: isAllLoading,
    isError: isAllError,
    error: allError,
    refetch: refetchAll,
  } = useSearch(debouncedQuery, "all");

  const searchAllResult = allData as SearchAllResult | undefined;

  // Trending hashtags query (for empty state)
  const { data: trendingHashtagsData } = useQuery({
    queryKey: ["trending-hashtags"],
    queryFn: async () => {
      const res = await api.get("/search/hashtags?q=trend&limit=10");
      return res.data as { data: SearchHashtag[] };
    },
    staleTime: 120000,
  });

  const trendingHashtags: SearchHashtag[] = trendingHashtagsData?.data || [
    { id: "1", name: "nature", postsCount: 12400 },
    { id: "2", name: "photography", postsCount: 38900 },
    { id: "3", name: "travel", postsCount: 24500 },
    { id: "4", name: "art", postsCount: 18200 },
    { id: "5", name: "lifestyle", postsCount: 9400 },
    { id: "6", name: "fitness", postsCount: 15300 },
  ];

  // Local storage recent searches
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("recent-searches");
        return stored ? JSON.parse(stored) : [];
      } catch {}
    }
    return [];
  });

  const removeRecent = (term: string) => {
    const updated = recentSearches.filter((t) => t !== term);
    setRecentSearches(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("recent-searches", JSON.stringify(updated));
    }
  };

  const clearRecent = () => {
    setRecentSearches([]);
    if (typeof window !== "undefined") {
      localStorage.removeItem("recent-searches");
    }
  };

  const formatPostsCount = (count: number) => {
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <div className="px-8 py-6 max-w-3xl space-y-4">
      {/* 1. Search Input Bar (Fix 2) */}
        <SearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          onDebouncedChange={setDebouncedQuery}
          onSelectRecent={(term) => {
            setSearchTerm(term);
            setDebouncedQuery(term);
          }}
        />

        {/* 2. Search Tabs (Fix 3) */}
        <SearchTabs activeTab={activeTab} onTabChange={setActiveTab} />

        {/* 3. Tab Contents */}
        {/* CASE A: Specific Tabs with query */}
        {debouncedQuery && activeTab === "users" && (
          <SearchUsersList query={debouncedQuery} />
        )}
        {debouncedQuery && activeTab === "posts" && (
          <SearchPostsGrid query={debouncedQuery} />
        )}
        {debouncedQuery && activeTab === "hashtags" && (
          <SearchHashtagsList query={debouncedQuery} />
        )}
        {debouncedQuery && activeTab === "reels" && (
          <SearchReelsGrid query={debouncedQuery} />
        )}

        {/* CASE B: ALL TAB with query */}
        {activeTab === "all" && debouncedQuery && (
          <div className="space-y-6 pt-2">
            {isAllLoading ? (
              <div className="space-y-6 animate-pulse">
                <div className="space-y-3">
                  <div className="h-4 w-24 bg-muted rounded" />
                  <div className="h-16 bg-card rounded-xl" />
                  <div className="h-16 bg-card rounded-xl" />
                </div>
                <div className="space-y-3">
                  <div className="h-4 w-24 bg-muted rounded" />
                  <div className="grid grid-cols-3 gap-1.5 h-32">
                    <div className="bg-card rounded-xl" />
                    <div className="bg-card rounded-xl" />
                    <div className="bg-card rounded-xl" />
                  </div>
                </div>
              </div>
            ) : isAllError ? (
              <ErrorState
                message={allError?.message || "Failed to load search results."}
                onRetry={() => refetchAll()}
              />
            ) : searchAllResult ? (
              <>
                {/* Users Section (Top 3) */}
                {searchAllResult.users.data.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-sm font-bold text-foreground">
                        People
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab("users")}
                        className="text-xs font-semibold text-pink-500 hover:text-pink-400 transition-colors cursor-pointer"
                      >
                        See all results →
                      </button>
                    </div>
                    <div className="space-y-1">
                      {searchAllResult.users.data.slice(0, 3).map((user) => (
                        <UserSearchCard key={user.id} user={user} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Hashtags Section (Top 3) */}
                {searchAllResult.hashtags.data.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-sm font-bold text-foreground">
                        Hashtags
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab("hashtags")}
                        className="text-xs font-semibold text-pink-500 hover:text-pink-400 transition-colors cursor-pointer"
                      >
                        See all →
                      </button>
                    </div>
                    <div className="space-y-1">
                      {searchAllResult.hashtags.data.slice(0, 3).map((hashtag) => (
                        <HashtagSearchCard key={hashtag.id} hashtag={hashtag} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Posts Section (3x2 mini grid) */}
                {searchAllResult.posts.data.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-sm font-bold text-foreground">
                        Posts
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab("posts")}
                        className="text-xs font-semibold text-pink-500 hover:text-pink-400 transition-colors cursor-pointer"
                      >
                        See all →
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 overflow-hidden rounded-xl">
                      {searchAllResult.posts.data.slice(0, 6).map((post) => (
                        <div key={post.id} className="relative aspect-square w-full">
                          <ExplorePostTile
                            post={post}
                            size="sm"
                            onClick={() => {
                              setSelectedPost(post);
                              setIsModalOpen(true);
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Fix 7 — No results state */}
                {searchAllResult.users.data.length === 0 &&
                  searchAllResult.hashtags.data.length === 0 &&
                  searchAllResult.posts.data.length === 0 && (
                    <div className="flex flex-col items-center py-16 gap-3">
                      <div className="text-4xl">🔍</div>
                      <p className="text-foreground font-semibold">
                        No results for &quot;{debouncedQuery}&quot;
                      </p>
                      <p className="text-muted-foreground text-sm">
                        Try different keywords
                      </p>
                    </div>
                  )}
              </>
            ) : null}
          </div>
        )}

        {/* CASE C: Empty state (Fix 4 & Fix 5 when no query) */}
        {!debouncedQuery && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 py-8">
            {/* Gradient icon */}
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center shadow-lg shadow-pink-500/20">
              <Search className="text-white" size={32} />
            </div>

            <h2 className="text-xl font-bold text-foreground">
              Discover something new
            </h2>
            <p className="text-muted-foreground text-sm text-center max-w-xs">
              Search for people, posts, hashtags, and reels across InstaClone
            </p>

            {/* Quick search suggestions */}
            <div className="flex flex-wrap gap-2 mt-2 justify-center max-w-md">
              {[
                "#photography",
                "#travel",
                "#food",
                "#art",
                "#music",
                "#fashion",
              ].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    const clean = tag.replace(/^#/, "");
                    setSearchTerm(tag);
                    setDebouncedQuery(clean);
                  }}
                  className="px-4 py-2 rounded-full bg-muted border border-border text-foreground text-sm hover:border-primary hover:text-primary transition-all duration-200 cursor-pointer shadow-xs"
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Fix 5 — Trending Hashtags pills grid */}
            {trendingHashtags.length > 0 && (
              <div className="w-full mt-6 space-y-3">
                <div className="flex items-center gap-1.5 justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-pink-500" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Trending Hashtags
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
                  {trendingHashtags.map((tag) => {
                    const cleanName = tag.name.replace(/^#/, "");
                    return (
                      <Link
                        href={`/hashtag/${cleanName}`}
                        key={tag.id}
                        className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted border border-border hover:border-primary/50 hover:bg-muted/80 transition-all duration-200 group cursor-pointer shadow-xs"
                      >
                        <span className="text-pink-500 font-bold text-sm">#</span>
                        <span className="text-foreground text-sm font-medium group-hover:text-primary transition-colors">
                          {cleanName}
                        </span>
                        <span className="text-muted-foreground text-xs">
                          {formatPostsCount(tag.postsCount || 0)} posts
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Post Modal */}
        <PostModal
          post={selectedPost}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedPost(null);
          }}
        />
    </div>
  );
}
