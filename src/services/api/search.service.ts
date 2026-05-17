import type { AutoService, Part, Store } from "@/types";
import type { SearchInput } from "@/lib/validations/api/search";
import type { PaginationMeta } from "./core/pagination";
import { createRepositories } from "./context";

export interface SearchResult {
  parts: Part[];
  services: AutoService[];
  stores: Store[];
  pagination: PaginationMeta;
}

export const searchApiService = {
  async search(input: SearchInput): Promise<SearchResult> {
    const repos = await createRepositories();
    const query = input.q;

    if (input.type === "parts") {
      const result = await repos.parts.findMany({
        page: input.page,
        limit: input.limit,
        query,
        inStock: false,
        sortBy: "relevance",
      });
      return {
        parts: result.data,
        services: [],
        stores: [],
        pagination: result.pagination,
      };
    }

    if (input.type === "services") {
      const result = await repos.services.findMany({
        page: input.page,
        limit: input.limit,
        query,
        city: input.city,
        sortBy: "rating",
      });
      return {
        parts: [],
        services: result.data,
        stores: [],
        pagination: result.pagination,
      };
    }

    if (input.type === "stores") {
      const result = await repos.stores.findMany({
        page: input.page,
        limit: input.limit,
        query,
        city: input.city,
      });
      return {
        parts: [],
        services: [],
        stores: result.data,
        pagination: result.pagination,
      };
    }

    const perTypeLimit = Math.max(1, Math.ceil(input.limit / 3));
    const [partsResult, servicesResult, storesResult] = await Promise.all([
      repos.parts.findMany({
        page: 1,
        limit: perTypeLimit,
        query,
        inStock: false,
        sortBy: "relevance",
      }),
      repos.services.findMany({
        page: 1,
        limit: perTypeLimit,
        query,
        city: input.city,
        sortBy: "rating",
      }),
      repos.stores.findMany({ page: 1, limit: perTypeLimit, query, city: input.city }),
    ]);

    const total =
      partsResult.pagination.total +
      servicesResult.pagination.total +
      storesResult.pagination.total;

    return {
      parts: partsResult.data,
      services: servicesResult.data,
      stores: storesResult.data,
      pagination: {
        page: input.page,
        limit: input.limit,
        total,
        totalPages: Math.ceil(total / input.limit) || 0,
        hasMore:
          partsResult.pagination.hasMore ||
          servicesResult.pagination.hasMore ||
          storesResult.pagination.hasMore,
      },
    };
  },
};
