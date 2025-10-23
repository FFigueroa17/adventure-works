"use client";

import { createContext, use, useMemo } from "react";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  roleId: string;
  role?: { id: string; name: string };
}

interface SessionValue {
  user: SessionUser | null;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser: SessionUser | null;
}) {
  const value = useMemo<SessionValue>(
    () => ({ user: initialUser }),
    [initialUser]
  );
  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionValue {
  const ctx = use(SessionContext);
  if (ctx === null) return { user: null };
  return ctx;
}
