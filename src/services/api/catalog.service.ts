import type { CatalogSearchParams } from "@/types/catalog";
import { getAdminSupabase } from "@/services/supabase/admin";
import { getServerSupabase } from "./core/supabase";
import { createCatalogRepository } from "./repositories/catalog.repository";

export const catalogApiService = {
  async search(input: CatalogSearchParams) {
    const db = (await getServerSupabase()) ?? getAdminSupabase();
    const repo = createCatalogRepository(db);
    return repo.search(input);
  },

  async getById(id: string, lat?: number, lng?: number) {
    const db = (await getServerSupabase()) ?? getAdminSupabase();
    const repo = createCatalogRepository(db);
    const product = await repo.findById(id, false);
    if (!product) return null;
    if (repo instanceof Object && "loadOffers" in repo) {
      product.offers = await (
        repo as import("./repositories/catalog.repository").SupabaseCatalogRepository
      ).loadOffers(id, lat, lng);
    }
    return product;
  },
};
