import type { NextRequest } from "next/server";
import { searchSchema } from "@/lib/validations/api/search";
import { parseQuery } from "@/services/api/core/validate";
import { handleApiRoute } from "@/services/api/core/response";
import { searchApiService } from "@/services/api/search.service";

export async function GET(request: NextRequest) {
  return handleApiRoute(async () => {
    const input = parseQuery(searchSchema, request.nextUrl.searchParams);
    return searchApiService.search(input);
  });
}
