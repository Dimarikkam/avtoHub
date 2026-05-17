import type { AutoService } from "@/types";
import type { PaginatedResult } from "@/services/api/core/pagination";

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  pagination?: PaginatedResult<unknown>["pagination"];
}

export async function fetchServices(params?: {
  query?: string;
  categoryId?: string;
  limit?: number;
}): Promise<AutoService[]> {
  const search = new URLSearchParams();
  if (params?.query) search.set("query", params.query);
  if (params?.categoryId) search.set("categoryId", params.categoryId);
  if (params?.limit) search.set("limit", String(params.limit));

  const res = await fetch(`/api/services?${search.toString()}`, {
    next: { revalidate: 120 },
  });
  const json = (await res.json()) as ApiEnvelope<AutoService[]>;
  if (!json.success) return [];
  return json.data;
}

export async function fetchServiceById(id: string): Promise<AutoService | null> {
  const res = await fetch(`/api/services/${id}`, { next: { revalidate: 60 } });
  if (res.status === 404) return null;
  const json = (await res.json()) as ApiEnvelope<AutoService>;
  return json.success ? json.data : null;
}
