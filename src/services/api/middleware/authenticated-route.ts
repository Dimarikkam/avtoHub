import type { NextRequest } from "next/server";
import { requireAuth, type AuthContext } from "../core/auth";
import { handleApiRoute, handleApiRoutePaginated } from "../core/response";
import type { PaginatedResult } from "../core/pagination";

export async function withAuth<T>(
  request: NextRequest,
  handler: (auth: AuthContext) => Promise<T>
) {
  return handleApiRoute(async () => {
    const auth = await requireAuth(request);
    return handler(auth);
  });
}

export async function withAuthPaginated<T>(
  request: NextRequest,
  handler: (auth: AuthContext) => Promise<PaginatedResult<T>>
) {
  return handleApiRoutePaginated(async () => {
    const auth = await requireAuth(request);
    return handler(auth);
  });
}
