"use client";

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useUsersSearch } from "../_lib/hooks";

export function UsersSearchInput() {
  const { search, setSearch } = useUsersSearch();

  return (
    <div className="relative max-w-96 mb-6">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder="Buscar usuarios..."
        value={search}
        onChange={(e) => setSearch(e.target.value || null)}
        className="pl-10"
      />
    </div>
  );
}
