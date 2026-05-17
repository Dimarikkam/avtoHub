import type { NextRequest } from "next/server";
import { storesListSchema } from "@/lib/validations/api/stores";
import { parseQuery } from "@/services/api/core/validate";
import { handleApiRoutePaginated } from "@/services/api/core/response";
import { storesApiService } from "@/services/api/domain/stores.service";

export async function GET(request: NextRequest) {
  return handleApiRoutePaginated(async () => {
    const input = parseQuery(storesListSchema, request.nextUrl.searchParams);
    return storesApiService.list(input);
  });
}
