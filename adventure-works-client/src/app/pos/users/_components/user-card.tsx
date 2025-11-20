"use client";

import { User } from "../_lib/schema";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Mail, Calendar } from "lucide-react";

interface UserCardProps {
  user: User;
}

function getInitials(name: string): string {
  const words = name.trim().split(" ");
  if (words.length === 1) {
    return words[0].charAt(0).toUpperCase();
  }
  return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("es-ES", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function UserCard({ user }: UserCardProps) {
  const initials = getInitials(user.name);

  return (
    <div className="group relative flex flex-row gap-4 rounded-xl border border-border bg-linear-to-br from-sidebar/60 to-sidebar p-4 transition-colors hover:border-border/80">
      {/* User Avatar */}
      <Avatar className="size-16 shrink-0">
        <AvatarFallback className="text-lg font-semibold bg-primary/10 text-primary">
          {initials}
        </AvatarFallback>
      </Avatar>

      {/* User Details */}
      <div className="flex flex-col h-full gap-2 flex-1 min-w-0">
        <div className="flex flex-col gap-1 px-2">
          <h3 className="font-medium text-base line-clamp-1">{user.name}</h3>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Mail className="size-3.5 shrink-0" />
            <p className="truncate">{user.email}</p>
          </div>
        </div>

        {/* Badges */}
        <div className="flex flex-col gap-2 mt-auto">
          <Badge
            variant="outline"
            className="gap-1.5 py-1 px-2 text-xs w-fit text-muted-foreground"
          >
            <Calendar className="size-3.5" />
            {formatDate(user.createdAt)}
          </Badge>
        </div>
      </div>
    </div>
  );
}
