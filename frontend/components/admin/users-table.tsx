"use client";

import React, { useState } from "react";
import {
  Search,
  Check,
  Shield,
  Ban,
  Trash2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  useAdminUsers,
  useBanUser,
  useVerifyBadge,
  useUpdateRole,
  useDeleteUser,
  AdminUserData,
} from "@/hooks/use-admin";
import { UserAvatar } from "@/components/shared/user-avatar";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";

export const UsersTable: React.FC = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch } = useAdminUsers(search, page);

  const { mutateAsync: banUser } = useBanUser();
  const { mutateAsync: verifyBadge } = useVerifyBadge();
  const { mutateAsync: updateRole } = useUpdateRole();
  const { mutateAsync: deleteUser } = useDeleteUser();

  const [userToDelete, setUserToDelete] = useState<AdminUserData | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const users = data?.data || [];
  const totalPages = Math.ceil((data?.total || 0) / 15) || 1;

  const handleToggleBan = async (user: AdminUserData) => {
    try {
      await banUser({ userId: user.id, isBanned: !user.isBanned });
      toast.success(user.isBanned ? `Unbanned @${user.username}` : `Banned @${user.username}`);
    } catch {
      toast.error("Failed to update ban status");
    }
  };

  const handleToggleVerify = async (user: AdminUserData) => {
    try {
      await verifyBadge({
        userId: user.id,
        isVerifiedBadge: !user.isVerifiedBadge,
      });
      toast.success(
        user.isVerifiedBadge
          ? `Removed verified badge from @${user.username}`
          : `Verified badge granted to @${user.username}`
      );
    } catch {
      toast.error("Failed to update verified badge");
    }
  };

  const handleToggleRole = async (user: AdminUserData) => {
    const nextRole = user.role === "ADMIN" ? "USER" : "ADMIN";
    try {
      await updateRole({ userId: user.id, role: nextRole });
      toast.success(`Role updated to ${nextRole} for @${user.username}`);
    } catch {
      toast.error("Failed to update role");
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);
    try {
      await deleteUser(userToDelete.id);
      toast.success(`User @${userToDelete.username} deleted.`);
      setUserToDelete(null);
    } catch {
      toast.error("Failed to delete user");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="space-y-4 select-none">
        {/* Search Bar */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by username or email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-border bg-card text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="text-xs font-semibold text-muted-foreground">
            Total: {data?.total ?? 0} users
          </div>
        </div>

        {/* Table Container */}
        <div className="w-full rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-muted/50 border-b border-border text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Verified</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Posts / Followers</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                        <span className="text-xs">Loading users...</span>
                      </div>
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-muted-foreground">
                      No users match your criteria.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                      {/* User Info */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar
                            src={user.avatar}
                            username={user.username}
                            size="sm"
                            className="w-9 h-9"
                          />
                          <div className="flex flex-col min-w-0">
                            <div className="flex items-center gap-1 font-semibold text-xs sm:text-sm text-foreground">
                              <span>{user.username}</span>
                              {user.isVerifiedBadge && <VerifiedBadge size="sm" />}
                            </div>
                            <span className="text-[11px] text-muted-foreground truncate max-w-[180px]">
                              {user.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleToggleRole(user)}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                            user.role === "ADMIN"
                              ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20"
                              : "bg-muted text-muted-foreground hover:bg-muted/80"
                          }`}
                          title="Click to toggle role"
                        >
                          <Shield className="w-3 h-3" />
                          <span>{user.role}</span>
                        </button>
                      </td>

                      {/* Verified Badge */}
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleToggleVerify(user)}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                            user.isVerifiedBadge
                              ? "bg-[#0095F6]/10 text-[#0095F6] border border-[#0095F6]/20"
                              : "bg-muted text-muted-foreground hover:bg-muted/80"
                          }`}
                          title="Click to toggle verified badge"
                        >
                          <Check className="w-3 h-3" />
                          <span>{user.isVerifiedBadge ? "Verified" : "Regular"}</span>
                        </button>
                      </td>

                      {/* Ban Status */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            user.isBanned
                              ? "bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/20"
                              : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          {user.isBanned ? "Banned" : "Active"}
                        </span>
                      </td>

                      {/* Posts / Followers */}
                      <td className="py-3 px-4 text-xs text-muted-foreground">
                        <span>{user.postsCount} posts</span> •{" "}
                        <span>{user.followersCount} followers</span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Ban / Unban Toggle */}
                          <button
                            onClick={() => handleToggleBan(user)}
                            className={`p-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              user.isBanned
                                ? "text-emerald-600 hover:bg-emerald-500/10"
                                : "text-amber-600 hover:bg-amber-500/10"
                            }`}
                            title={user.isBanned ? "Unban user" : "Ban user"}
                          >
                            <Ban className="w-4 h-4" />
                          </button>

                          {/* Delete User */}
                          <button
                            onClick={() => setUserToDelete(user)}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                            title="Delete user account"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/20 text-xs">
            <span className="text-muted-foreground">
              Page {page} of {totalPages}
            </span>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="h-8 px-2.5 rounded-lg text-xs cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                <span>Prev</span>
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="h-8 px-2.5 rounded-lg text-xs cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete User Confirmation Dialog */}
      <ConfirmDialog
        open={!!userToDelete}
        onOpenChange={(open) => !open && setUserToDelete(null)}
        title={`Delete @${userToDelete?.username}?`}
        description="This will permanently remove the user account, posts, reels, comments, and media from the platform. This action cannot be undone."
        confirmLabel="Delete User"
        variant="destructive"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};
