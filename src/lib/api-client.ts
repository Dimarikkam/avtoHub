import type { CatalogProduct } from "@/types/catalog";
import type { PaginatedResult } from "@/services/api/core/pagination";

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  pagination?: PaginatedResult<unknown>["pagination"];
  error?: { message: string };
}

export async function fetchCatalogProducts(params: {
  q?: string;
  brand?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sortBy?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResult<CatalogProduct>> {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.brand) search.set("brand", params.brand);
  if (params.category) search.set("category", params.category);
  if (params.minPrice != null) search.set("minPrice", String(params.minPrice));
  if (params.maxPrice != null) search.set("maxPrice", String(params.maxPrice));
  if (params.inStock) search.set("inStock", "true");
  if (params.sortBy) search.set("sortBy", params.sortBy);
  if (params.page) search.set("page", String(params.page));
  if (params.limit) search.set("limit", String(params.limit));

  const res = await fetch(`/api/catalog/products?${search.toString()}`, {
    next: { revalidate: 60 },
  });
  const json = (await res.json()) as ApiEnvelope<CatalogProduct[]>;
  if (!json.success) throw new Error(json.error?.message ?? "Failed to load catalog");
  return {
    data: json.data,
    pagination: json.pagination ?? {
      page: 1,
      limit: 20,
      total: json.data.length,
      totalPages: 1,
      hasMore: false,
    },
  };
}

export async function fetchCatalogProduct(id: string): Promise<CatalogProduct | null> {
  const res = await fetch(`/api/catalog/products/${id}`, { next: { revalidate: 30 } });
  if (res.status === 404) return null;
  const json = (await res.json()) as ApiEnvelope<CatalogProduct>;
  if (!json.success) return null;
  return json.data;
}
