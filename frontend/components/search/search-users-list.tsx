"use client";

import React from "react";
import { useSearch, SearchUser } from "@/hooks/use-search";
import { UserSearchCard } from "./user-search-card";
import { SearchNoResults } from "./search-no-results";
import { ErrorState } from "@/components/shared/error-state";

interface SearchUsersListProps {
  query: string;
}

export const SearchUsersList: React.FC<SearchUsersListProps> = ({ query }) => {
  const { data, isLoading, isError, error, refetch } = useSearch(query, "users");

  const users: SearchUser[] = (data as { data: SearchUser[] })?.data || [];

  if (isLoading) {
    return (
      <div className="space-y-2 py-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border animate-pulse"
          >
            <div className="w-11 h-11 rounded-full bg-muted shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-28 bg-muted rounded" />
              <div className="h-3 w-40 bg-muted rounded" />
            </div>
            <div className="w-16 h-7 rounded-xl bg-muted shrink-0" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-8">
        <ErrorState
          message={error?.message || "Failed to search users."}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (users.length === 0) {
    return <SearchNoResults query={query} />;
  }

  return (
    <div className="space-y-1 py-1">
      {users.map((user) => (
        <UserSearchCard key={user.id} user={user} />
      ))}
    </div>
  );
};
