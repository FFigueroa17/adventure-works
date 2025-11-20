import "server-only";

import { getAuthTokenFromCookie } from "@/lib/auth/cookies";

const BASE_URL = process.env.BACKEND_BASE_URL;

if (!BASE_URL) {
  // Intentionally not throwing in module scope to avoid build-time crash in CI; runtime checks below
}

export interface ServerFetchOptions extends RequestInit {
  json?: unknown;
  auth?: boolean;
  timeoutMs?: number;
}

export async function serverFetch<T = unknown>(
  path: string,
  init: ServerFetchOptions = {}
): Promise<T> {
  if (!BASE_URL) {
    throw new Error("BACKEND_BASE_URL is not set");
  }

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  if (init.json !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  if (init.auth !== false) {
    const token = await getAuthTokenFromCookie();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
    body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
    cache: init.cache ?? "no-store",
    // Ensure credentials not sent cross-origin; we forward token explicitly
    credentials: "omit",
  });

  if (!res.ok) {
    // Attempt to surface backend error message
    let message = res.statusText;
    try {
      const data = await res.json();
      message = (data?.message as string) ?? message;
    } catch {}
    const error = new Error(`${res.status} ${message}`);
    // @ts-expect-error attach code
    error.status = res.status;
    throw error;
  }

  // Handle empty body
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : (undefined as unknown as T);
}
