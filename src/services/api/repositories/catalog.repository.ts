import type { SupabaseClient } from "@supabase/supabase-js";
import type { CatalogProduct, CatalogSearchParams, ProductOffer } from "@/types/catalog";
import {
  buildPaginationMeta,
  getRange,
  normalizePagination,
  type PaginatedResult,
} from "../core/pagination";
import { assertNoError } from "../core/supabase";
import { cacheGet, cacheSet } from "@/integrations/cache/redis-cache";
import { createHash } from "crypto";

export interface CatalogRepository {
  search(input: CatalogSearchParams): Promise<PaginatedResult<CatalogProduct>>;
  findById(id: string, includeOffers?: boolean): Promise<CatalogProduct | null>;
}

export class SupabaseCatalogRepository implements CatalogRepository {
  constructor(private readonly db: SupabaseClient) {}

  async search(input: CatalogSearchParams): Promise<PaginatedResult<CatalogProduct>> {
    const cacheKey = `catalog:search:${hashParams(input)}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return JSON.parse(cached) as PaginatedResult<CatalogProduct>;

    const pagination = normalizePagination(input.page, input.limit);
    const { from, to } = getRange(pagination);

    let query = this.db
      .from("product_master")
      .select("*", { count: "exact" });

    if (input.brand) query = query.ilike("brand", input.brand);
    if (input.category) query = query.ilike("category", `%${input.category}%`);
    if (input.minPrice != null) query = query.gte("best_price", input.minPrice);
    if (input.maxPrice != null) query = query.lte("best_price", input.maxPrice);
    if (input.inStock) query = query.gt("total_stock", 0);
    if (input.query) {
      const q = `%${input.query}%`;
      query = query.or(
        `title.ilike.${q},brand.ilike.${q},article.ilike.${q},oem_number.ilike.${q}`
      );
    }

    switch (input.sortBy) {
      case "price_asc":
        query = query.order("best_price", { ascending: true, nullsFirst: false });
        break;
      case "price_desc":
        query = query.order("best_price", { ascending: false, nullsFirst: false });
        break;
      case "stock":
        query = query.order("total_stock", { ascending: false });
        break;
      case "offers":
        query = query.order("offers_count", { ascending: false });
        break;
      default:
        query = query.order("offers_count", { ascending: false });
    }

    query = query.range(from, to);
    const result = await query;
    const rows = assertNoError(result) ?? [];

    const data: CatalogProduct[] = rows.map((r) => mapMaster(r as Record<string, unknown>));
    const response: PaginatedResult<CatalogProduct> = {
      data,
      pagination: buildPaginationMeta(result.count ?? data.length, pagination),
    };

    await cacheSet(cacheKey, JSON.stringify(response), 120);
    return response;
  }

  async findById(id: string, includeOffers = true): Promise<CatalogProduct | null> {
    const { data, error } = await this.db
      .from("product_master")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    const product = mapMaster(data as Record<string, unknown>);
    if (includeOffers) {
      product.offers = await this.loadOffers(id, undefined, undefined);
    }
    return product;
  }

  async loadOffers(
    masterId: string,
    lat?: number,
    lng?: number
  ): Promise<ProductOffer[]> {
    const { data, error } = await this.db
      .from("product_offers")
      .select(
        `
        id, company_id, store_id, price, stock, warehouse, availability, delivery_days,
        companies ( id, name ),
        stores ( id, name, city, lat, lng )
      `
      )
      .eq("master_product_id", masterId)
      .eq("is_active", true)
      .order("price", { ascending: true });

    if (error) throw error;

    const offers = (data ?? []).map((row) => {
      const companies = row.companies as unknown as { id: string; name: string } | null;
      const stores = row.stores as unknown as {
        id: string;
        name: string;
        city: string;
        lat: number;
        lng: number;
      } | null;

      return {
        id: row.id as string,
        company_id: row.company_id as string,
        company_name: companies?.name ?? "Продавец",
        store_id: row.store_id as string | null,
        store_name: stores?.name ?? null,
        store_city: stores?.city ?? null,
        store_lat: stores?.lat ?? null,
        store_lng: stores?.lng ?? null,
        price: Number(row.price),
        stock: Number(row.stock),
        warehouse: row.warehouse as string | null,
        availability: row.availability as ProductOffer["availability"],
        delivery_days: row.delivery_days as number | null,
        distanceKm:
          lat != null && lng != null && stores
            ? haversineKm(lat, lng, stores.lat, stores.lng)
            : undefined,
      };
    });

    if (lat != null && lng != null) {
      offers.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
    }

    return offers.map(({ distanceKm: _d, ...o }) => o);
  }
}

function mapMaster(row: Record<string, unknown>): CatalogProduct {
  return {
    id: String(row.id),
    canonical_key: String(row.canonical_key),
    article: String(row.article),
    brand: String(row.brand),
    title: String(row.title),
    description: row.description ? String(row.description) : null,
    images: Array.isArray(row.images) ? (row.images as string[]) : [],
    category: row.category ? String(row.category) : null,
    oem_number: row.oem_number ? String(row.oem_number) : null,
    best_price: row.best_price != null ? Number(row.best_price) : null,
    total_stock: Number(row.total_stock ?? 0),
    offers_count: Number(row.offers_count ?? 0),
  };
}

function hashParams(input: CatalogSearchParams): string {
  return createHash("md5").update(JSON.stringify(input)).digest("hex");
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function createCatalogRepository(db: SupabaseClient): CatalogRepository {
  return new SupabaseCatalogRepository(db);
}
