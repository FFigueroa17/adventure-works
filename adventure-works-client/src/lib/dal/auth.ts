import "server-only";

import { cache } from "react";
import { serverFetch } from "@/lib/dal/http";

export interface RoleDto {
  id: string;
  name: string;
}

export interface UserDto {
  id: string;
  email: string;
  name: string;
  roleId: string;
  role?: RoleDto;
}

interface WhoAmIResponse {
  success: boolean;
  message: string;
  data: {
    user: UserDto;
  };
}

export const getCurrentUser = cache(async (): Promise<UserDto | null> => {
  try {
    const res = await serverFetch<WhoAmIResponse>("/api/auth/whoami", {
      auth: true,
      cache: "no-store",
    });
    return res?.data?.user ?? null;
  } catch {
    return null;
  }
});
