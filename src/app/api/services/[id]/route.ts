import type { NextRequest } from "next/server";
import { handleApiRoute } from "@/services/api/core/response";
import { servicesApiService } from "@/services/api/domain/services.service";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleApiRoute(() => servicesApiService.getById(id));
}
