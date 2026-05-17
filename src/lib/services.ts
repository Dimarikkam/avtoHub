import { calcDistanceKm } from "@/lib/catalog";
import type { AutoService, ServiceCategory } from "@/types";

export interface CatalogService extends AutoService {
  category: ServiceCategory;
  distanceKm: number;
}

export interface ServiceFilters {
  query: string;
  categorySlug: string | null;
  minRating: number | null;
  maxDistance: number | null;
  maxPrice: number | null;
  sortBy: "relevance" | "rating" | "distance" | "price_asc" | "price_desc";
}

export const DEFAULT_SERVICE_FILTERS: ServiceFilters = {
  query: "",
  categorySlug: null,
  minRating: null,
  maxDistance: null,
  maxPrice: null,
  sortBy: "relevance",
};

export function enrichServices(
  services: AutoService[],
  categories: ServiceCategory[]
): CatalogService[] {
  return services
    .map((service) => {
      const category = categories.find((c) => c.id === service.category_id);
      if (!category) return null;
      return {
        ...service,
        category,
        distanceKm: calcDistanceKm(service.lat, service.lng),
      };
    })
    .filter((s): s is CatalogService => s != null);
}

export function filterServices(items: CatalogService[], filters: ServiceFilters): CatalogService[] {
  let result = [...items];

  if (filters.query) {
    const q = filters.query.toLowerCase();
    result = result.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q) ||
        s.category.name.toLowerCase().includes(q) ||
        (s.description?.toLowerCase().includes(q) ?? false)
    );
  }

  if (filters.categorySlug) {
    result = result.filter((s) => s.category.slug === filters.categorySlug);
  }

  if (filters.minRating != null) {
    result = result.filter((s) => s.rating >= filters.minRating!);
  }

  if (filters.maxDistance != null) {
    result = result.filter((s) => s.distanceKm <= filters.maxDistance!);
  }

  if (filters.maxPrice != null) {
    result = result.filter((s) => s.price_from <= filters.maxPrice!);
  }

  switch (filters.sortBy) {
    case "rating":
      result.sort((a, b) => b.rating - a.rating);
      break;
    case "distance":
      result.sort((a, b) => a.distanceKm - b.distanceKm);
      break;
    case "price_asc":
      result.sort((a, b) => a.price_from - b.price_from);
      break;
    case "price_desc":
      result.sort((a, b) => b.price_from - a.price_from);
      break;
    default:
      break;
  }

  return result;
}

export function countServicesByCategory(
  items: CatalogService[]
): Record<string, number> {
  return items.reduce<Record<string, number>>((acc, s) => {
    acc[s.category.slug] = (acc[s.category.slug] ?? 0) + 1;
    return acc;
  }, {});
}

export function countActiveServiceFilters(filters: ServiceFilters): number {
  let n = 0;
  if (filters.categorySlug) n++;
  if (filters.minRating != null) n++;
  if (filters.maxDistance != null) n++;
  if (filters.maxPrice != null) n++;
  return n;
}
