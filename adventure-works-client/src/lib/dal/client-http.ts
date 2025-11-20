import { getAuthToken } from "@/lib/auth/actions";

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;

if (!BASE_URL) {
  throw new Error("NEXT_PUBLIC_BACKEND_BASE_URL is not set");
}

export interface ClientFetchOptions extends RequestInit {
  json?: unknown;
  timeoutMs?: number;
}

export async function clientFetch<T = unknown>(
  path: string,
  init: ClientFetchOptions = {}
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  if (init.json !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  // Get token from cookies
  const token = await getAuthToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
    body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
    cache: init.cache ?? "no-store",
    credentials: "omit",
  });

  if (!res.ok) {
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

  const text = await res.text();
  return text ? (JSON.parse(text) as T) : (undefined as unknown as T);
}
