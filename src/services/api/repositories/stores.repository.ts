import type { SupabaseClient } from "@supabase/supabase-js";
import type { Store } from "@/types";
import type { StoresListInput } from "@/lib/validations/api/stores";
import { mapStore } from "../mappers";
import { assertNoError } from "../core/supabase";
import {
  buildPaginationMeta,
  getRange,
  normalizePagination,
  type PaginatedResult,
} from "../core/pagination";
import { NotFoundError, DatabaseError } from "../core/errors";

export interface StoresRepository {
  findMany(input: StoresListInput): Promise<PaginatedResult<Store>>;
  findById(id: string): Promise<Store | null>;
}

class SupabaseStoresRepository implements StoresRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findMany(input: StoresListInput): Promise<PaginatedResult<Store>> {
    const pagination = normalizePagination(input.page, input.limit);
    const { from, to } = getRange(pagination);

    let query = this.db.from("stores").select("*", { count: "exact" }).eq("is_active", true);
    if (input.city) query = query.ilike("city", `%${input.city}%`);
    if (input.query) {
      const q = `%${input.query}%`;
      query = query.or(`name.ilike.${q},address.ilike.${q}`);
    }
    query = query.order("rating", { ascending: false }).range(from, to);

    const result = await query;
    const rows = assertNoError(result) ?? [];
    return {
      data: rows.map((r) => mapStore(r as Record<string, unknown>)),
      pagination: buildPaginationMeta(result.count ?? rows.length, pagination),
    };
  }

  async findById(id: string): Promise<Store | null> {
    const result = await this.db.from("stores").select("*").eq("id", id).maybeSingle();
    if (result.error) throw result.error;
    return result.data ? mapStore(result.data as Record<string, unknown>) : null;
  }
}

export function createStoresRepository(db: SupabaseClient | null): StoresRepository {
  if (!db) throw new DatabaseError("Database not configured");
  return new SupabaseStoresRepository(db);
}

export async function getStoreOrThrow(repo: StoresRepository, id: string): Promise<Store> {
  const store = await repo.findById(id);
  if (!store) throw new NotFoundError("Store");
  return store;
}
