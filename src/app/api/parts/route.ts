import type { NextRequest } from "next/server";
import { partsListSchema } from "@/lib/validations/api/parts";
import { parseQuery } from "@/services/api/core/validate";
import { handleApiRoutePaginated } from "@/services/api/core/response";
import { partsApiService } from "@/services/api/domain/parts.service";

export async function GET(request: NextRequest) {
  return handleApiRoutePaginated(async () => {
    const input = parseQuery(partsListSchema, request.nextUrl.searchParams);
    return partsApiService.list(input);
  });
}
