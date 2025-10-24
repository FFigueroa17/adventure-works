"use client";

import { useQuery } from "@tanstack/react-query";
import { StatsGrid } from "@/components/stats-grid";
import { UserGrid } from "./user-grid";
import { UsersSearchInput } from "./users-search-input";
import { UsersPagination } from "./users-pagination";
import { Users, UserCheck, Shield, Clock } from "lucide-react";
import { getUsers, usersKeys } from "../_lib/queries";
import { useUsersSearch } from "../_lib/hooks";
import { useMemo } from "react";

export function UsersClient() {
  const { search, page, limit } = useUsersSearch();

  const { data } = useQuery({
    queryKey: usersKeys.list({ search, page, limit }),
    queryFn: () => getUsers({ search, page, limit }),
  });

  const users = useMemo(() => data?.data ?? [], [data?.data]);
  const pagination = data?.pagination;

  // Calculate stats
  const stats = useMemo(() => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    return {
      total: users.length,
      active: users.filter((u) => new Date(u.createdAt) >= thirtyDaysAgo)
        .length,
      // Note: We don't have role names, so we'll count unique roleIds as a proxy
      // In a real implementation, you'd compare against known admin role IDs
      adminUsers: new Set(users.map((u) => u.roleId)).size,
      recentlyCreated: users.filter(
        (u) => new Date(u.createdAt) >= sevenDaysAgo
      ).length,
    };
  }, [users]);

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">Usuarios del sistema</h1>
          <p className="text-sm text-muted-foreground">
            Visualiza todos los usuarios registrados en el sistema.
          </p>
        </div>
      </div>

      <StatsGrid
        stats={[
          {
            title: "Total Usuarios",
            value: stats.total.toString(),
            change: { value: "+12%", trend: "up" },
            icon: <Users className="size-5" />,
          },
          {
            title: "Activos (30d)",
            value: stats.active.toString(),
            change: { value: "+8%", trend: "up" },
            icon: <UserCheck className="size-5" />,
          },
          {
            title: "Roles Únicos",
            value: stats.adminUsers.toString(),
            change: { value: "0", trend: "up" },
            icon: <Shield className="size-5" />,
          },
          {
            title: "Recientes (7d)",
            value: stats.recentlyCreated.toString(),
            change: { value: "+2", trend: "up" },
            icon: <Clock className="size-5" />,
          },
        ]}
      />

      <div className="min-h-screen flex-1 md:min-h-min">
        <UsersSearchInput />

        <UserGrid users={users} />

        {pagination && (
          <div className="mt-6">
            <UsersPagination
              totalItems={pagination.total}
              currentPage={page}
              itemsPerPage={limit}
            />
          </div>
        )}
      </div>
    </>
  );
}
