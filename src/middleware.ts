import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow static files and internal Next.js assets
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico") ||
    pathname === "/tracker.js"
  ) {
    return NextResponse.next();
  }

  // Allow public customer-facing routes & webhooks
  if (
    pathname === "/landing" ||
    pathname === "/register" ||
    pathname.startsWith("/quote") ||
    pathname.startsWith("/api/proposals/public") ||
    pathname.startsWith("/api/v1/leads/ingest") ||
    pathname.startsWith("/api/v1/webhooks") ||
    pathname.startsWith("/api/agent") ||
    pathname.startsWith("/api/auth")
  ) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get("crm_session")?.value;

  // If on login or register and already has session, redirect to dashboard
  if (pathname === "/login" || pathname === "/register") {
    if (sessionCookie) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  // If visitor is at root '/' without session, send to public landing page
  if (pathname === "/" && !sessionCookie) {
    return NextResponse.redirect(new URL("/landing", request.url));
  }

  // If trying to access any CRM dashboard route without session
  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
