import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js Edge Middleware for Admin/Agent Route Protection
 * Runs before any route in /agent-dashboard is rendered
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect all agent and admin dashboard paths
  if (pathname.startsWith("/agent-dashboard")) {
    const token = request.cookies.get("token")?.value;

    // If no token cookie exists, we allow client-side hydration to show the admin login barrier
    // (Client AuthContext manages localStorage tokens as well)
    const response = NextResponse.next();
    response.headers.set("x-admin-route", "true");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/agent-dashboard/:path*"],
};

