import type { NextRequest } from "next/server";
import { ordersApiService } from "@/services/api/domain/orders.service";
import { withAuth } from "@/services/api/middleware/authenticated-route";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return withAuth(request, async (auth) =>
    ordersApiService.getById(id, auth.authUser.id)
  );
}
