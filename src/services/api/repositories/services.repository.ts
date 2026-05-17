import type { SupabaseClient } from "@supabase/supabase-js";
import type { AutoService } from "@/types";
import type { ServicesListInput } from "@/lib/validations/api/services";
import { mapService } from "../mappers";
import { assertNoError } from "../core/supabase";
import {
  buildPaginationMeta,
  getRange,
  normalizePagination,
  type PaginatedResult,
} from "../core/pagination";
import { NotFoundError, DatabaseError } from "../core/errors";

export interface ServicesRepository {
  findMany(input: ServicesListInput): Promise<PaginatedResult<AutoService>>;
  findById(id: string): Promise<AutoService | null>;
}

class SupabaseServicesRepository implements ServicesRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findMany(input: ServicesListInput): Promise<PaginatedResult<AutoService>> {
    const pagination = normalizePagination(input.page, input.limit);
    const { from, to } = getRange(pagination);

    let query = this.db.from("services").select("*", { count: "exact" }).eq("is_active", true);
    if (input.categoryId) query = query.eq("category_id", input.categoryId);
    if (input.city) query = query.ilike("city", `%${input.city}%`);
    if (input.query) {
      const q = `%${input.query}%`;
      query = query.or(`name.ilike.${q},address.ilike.${q}`);
    }
    query = query.order("rating", { ascending: false }).range(from, to);

    const result = await query;
    const rows = assertNoError(result) ?? [];
    return {
      data: rows.map((r) => mapService(r as Record<string, unknown>)),
      pagination: buildPaginationMeta(result.count ?? rows.length, pagination),
    };
  }

  async findById(id: string): Promise<AutoService | null> {
    const result = await this.db.from("services").select("*").eq("id", id).maybeSingle();
    if (result.error) throw result.error;
    return result.data ? mapService(result.data as Record<string, unknown>) : null;
  }
}

export function createServicesRepository(db: SupabaseClient | null): ServicesRepository {
  if (!db) throw new DatabaseError("Database not configured");
  return new SupabaseServicesRepository(db);
}

export async function getServiceOrThrow(
  repo: ServicesRepository,
  id: string
): Promise<AutoService> {
  const service = await repo.findById(id);
  if (!service) throw new NotFoundError("Service");
  return service;
}
