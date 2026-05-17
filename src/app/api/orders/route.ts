import type { NextRequest } from "next/server";
import { createOrderSchema, ordersListSchema } from "@/lib/validations/api/orders";
import { parseBody, parseQuery } from "@/services/api/core/validate";
import { ordersApiService } from "@/services/api/domain/orders.service";
import { withAuth, withAuthPaginated } from "@/services/api/middleware/authenticated-route";

export async function GET(request: NextRequest) {
  return withAuthPaginated(request, async (auth) => {
    const input = parseQuery(ordersListSchema, request.nextUrl.searchParams);
    return ordersApiService.list(auth.authUser.id, input);
  });
}

export async function POST(request: NextRequest) {
  return withAuth(request, async (auth) => {
    const body = await request.json();
    const input = parseBody(createOrderSchema, body);
    return ordersApiService.create(auth.authUser.id, input);
  });
}
