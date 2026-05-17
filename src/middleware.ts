import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/services/supabase/middleware";

/** Auth refresh only on routes that need a session — faster public pages */
const AUTH_PATHS = [
  "/profile",
  "/orders",
  "/checkout",
  "/api/orders",
  "/api/appointments",
  "/api/integrations",
  "/api/company",
];

function needsAuth(pathname: string): boolean {
  return AUTH_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function middleware(request: NextRequest) {
  if (!needsAuth(request.nextUrl.pathname)) {
    return NextResponse.next();
  }
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
