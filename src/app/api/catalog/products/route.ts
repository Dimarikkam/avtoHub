import { catalogApiService } from "@/services/api/catalog.service";
import { jsonPaginated, handleApiError } from "@/services/api/core/response";
import { z } from "zod";

const querySchema = z.object({
  q: z.string().optional(),
  brand: z.string().optional(),
  category: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  inStock: z.coerce.boolean().optional(),
  sortBy: z
    .enum(["relevance", "price_asc", "price_desc", "stock", "offers"])
    .optional()
    .default("relevance"),
  page: z.coerce.number().optional().default(1),
  limit: z.coerce.number().optional().default(20),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));
    const result = await catalogApiService.search({
      query: query.q,
      brand: query.brand,
      category: query.category,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      inStock: query.inStock,
      sortBy: query.sortBy,
      page: query.page,
      limit: query.limit,
    });
    return jsonPaginated(result);
  } catch (error) {
    return handleApiError(error);
  }
}
