import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js Edge Middleware for Customer & Agent Dashboard Route Protection.
 * Protects /user-dashboard/* and /agent-dashboard/* by requiring an auth token cookie.
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isUserDashboard = pathname.startsWith("/user-dashboard");
  const isAgentDashboard = pathname.startsWith("/agent-dashboard");

  if (isUserDashboard || isAgentDashboard) {
    const token = request.cookies.get("token")?.value;

    if (!token) {
      const loginUrl = new URL("/login", request.url);
      const safeRedirect = `${pathname}${search || ""}`;
      if (safeRedirect.startsWith("/") && !safeRedirect.startsWith("//")) {
        loginUrl.searchParams.set("redirect", safeRedirect);
      }
      return NextResponse.redirect(loginUrl);
    }

    const response = NextResponse.next();
    response.headers.set("x-protected-route", isAgentDashboard ? "agent" : "user");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/user-dashboard/:path*", "/agent-dashboard/:path*"],
};
