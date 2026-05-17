import type { SupabaseClient } from "@supabase/supabase-js";
import type { Part } from "@/types";
import type { PartsListInput } from "@/lib/validations/api/parts";
import { mapPart } from "../mappers";
import { assertNoError } from "../core/supabase";
import {
  buildPaginationMeta,
  getRange,
  normalizePagination,
  type PaginatedResult,
} from "../core/pagination";
import { NotFoundError, DatabaseError } from "../core/errors";
import { createCatalogRepository } from "./catalog.repository";

export interface PartsRepository {
  findMany(input: PartsListInput): Promise<PaginatedResult<Part>>;
  findById(id: string): Promise<Part | null>;
}

/** @deprecated Use catalog repository — parts are synced from 1C via product_master */
class SupabasePartsRepository implements PartsRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findMany(input: PartsListInput): Promise<PaginatedResult<Part>> {
    const catalog = createCatalogRepository(this.db);
    const result = await catalog.search({
      query: input.query,
      brand: input.brand ?? undefined,
      category: input.category ?? undefined,
      minPrice: input.minPrice ?? undefined,
      maxPrice: input.maxPrice ?? undefined,
      inStock: input.inStock,
      page: input.page,
      limit: input.limit,
    });

    return {
      data: result.data.map(catalogToPart),
      pagination: result.pagination,
    };
  }

  async findById(id: string): Promise<Part | null> {
    const catalog = createCatalogRepository(this.db);
    const product = await catalog.findById(id);
    return product ? catalogToPart(product) : null;
  }
}

function catalogToPart(p: import("@/types/catalog").CatalogProduct): Part {
  return {
    id: p.id,
    store_id: "",
    name: p.title,
    description: p.description,
    category: p.category ?? "",
    brand: p.brand,
    oem_number: p.oem_number,
    price: p.best_price ?? 0,
    stock: p.total_stock,
    image_url: p.images[0] ?? null,
    rating: 0,
    reviews_count: 0,
  };
}

export function createPartsRepository(db: SupabaseClient | null): PartsRepository {
  if (!db) throw new DatabaseError("Database not configured");
  return new SupabasePartsRepository(db);
}

export async function getPartOrThrow(repo: PartsRepository, id: string): Promise<Part> {
  const part = await repo.findById(id);
  if (!part) throw new NotFoundError("Part");
  return part;
}
