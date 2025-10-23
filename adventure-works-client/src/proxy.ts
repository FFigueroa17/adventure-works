import { NextRequest, NextResponse } from "next/server";

const AUTH_COOKIE_KEY = "auth_token";

export default function proxyMiddleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(AUTH_COOKIE_KEY)?.value;

  const isAuthPage = pathname.startsWith("/auth");
  const isProtected = pathname.startsWith("/pos");

  if (isProtected && !token) {
    const url = new URL("/auth", req.url);
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  if (isAuthPage && token) {
    return NextResponse.redirect(new URL("/pos", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/pos/:path*", "/auth/:path*"],
};
