import type { NextRequest } from "next/server";
import { servicesListSchema } from "@/lib/validations/api/services";
import { parseQuery } from "@/services/api/core/validate";
import { handleApiRoutePaginated } from "@/services/api/core/response";
import { servicesApiService } from "@/services/api/domain/services.service";

export async function GET(request: NextRequest) {
  return handleApiRoutePaginated(async () => {
    const input = parseQuery(servicesListSchema, request.nextUrl.searchParams);
    return servicesApiService.list(input);
  });
}
