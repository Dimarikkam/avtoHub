import { cache } from "react";
import { catalogApiService } from "@/services/api/catalog.service";
import { servicesApiService } from "@/services/api/domain/services.service";
import type { CatalogProduct } from "@/types/catalog";
import type { AutoService } from "@/types";

export interface HomePageData {
  products: CatalogProduct[];
  services: AutoService[];
}

export const getHomePageData = cache(async (): Promise<HomePageData> => {
  try {
    const [productsResult, servicesResult] = await Promise.all([
      catalogApiService.search({ limit: 6, inStock: true }),
      servicesApiService.list({ limit: 4, page: 1, sortBy: "rating" }),
    ]);
    return {
      products: productsResult.data,
      services: servicesResult.data,
    };
  } catch {
    return { products: [], services: [] };
  }
});
