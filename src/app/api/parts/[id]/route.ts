import type { NextRequest } from "next/server";
import { handleApiRoute } from "@/services/api/core/response";
import { partsApiService } from "@/services/api/domain/parts.service";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleApiRoute(() => partsApiService.getById(id));
}
