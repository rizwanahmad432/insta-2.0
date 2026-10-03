import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const publicRoutes = [
  "/login",
  "/register",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
  "/landing",
  "/auth/verify-email",
  "/auth/reset-password",
  "/auth/login",
  "/auth/register",
];

function isTokenValid(token: string | undefined | null): boolean {
  if (!token) return false;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = atob(base64);
    const payload = JSON.parse(jsonPayload);
    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
      return false; // Expired
    }
    return true;
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  const rawToken = request.cookies.get("accessToken")?.value;
  const { pathname, search } = request.nextUrl;

  // Handle legacy /auth/* links (e.g. from verification or reset emails)
  if (pathname.startsWith("/auth/")) {
    const cleanPath = pathname.replace(/^\/auth/, "");
    const url = new URL(`${cleanPath}${search}`, request.url);
    return NextResponse.redirect(url);
  }

  const isPublic = publicRoutes.some((route) => pathname.startsWith(route));
  const hasValidToken = isTokenValid(rawToken);

  // If token is invalid or expired, clear the cookie to avoid redirect loops
  if (rawToken && !hasValidToken) {
    const response = isPublic
      ? NextResponse.next()
      : NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("accessToken");
    return response;
  }

  // If unauthenticated and trying to access a private route, redirect to login
  if (!hasValidToken && !isPublic) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // If authenticated and trying to access an auth page, redirect to home feed
  if (hasValidToken && isPublic && pathname !== "/landing") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
