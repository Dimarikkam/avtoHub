import type { NextRequest } from "next/server";
import { handleApiRoute } from "@/services/api/core/response";
import { storesApiService } from "@/services/api/domain/stores.service";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleApiRoute(() => storesApiService.getById(id));
}
