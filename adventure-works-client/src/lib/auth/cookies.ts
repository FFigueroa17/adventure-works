import "server-only";

import { cookies } from "next/headers";

const AUTH_COOKIE_KEY = "auth_token";

interface SetTokenOptions {
  maxAgeSeconds?: number;
}

export async function setAuthTokenCookie(
  token: string,
  options: SetTokenOptions = {}
) {
  const maxAge = options.maxAgeSeconds ?? 60 * 60 * 24 * 7; // 7 days
  const cookieStore = await cookies();

  cookieStore.set(AUTH_COOKIE_KEY, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function deleteAuthTokenCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_KEY);
}

export async function getAuthTokenFromCookie(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_COOKIE_KEY)?.value ?? null;
}

export { AUTH_COOKIE_KEY };
