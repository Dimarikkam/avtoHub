import type { CatalogPart, Part, SearchFilters, Store } from "@/types";

/** User location for distance calc (Moscow center, MVP) */
const USER_LAT = 55.7558;
const USER_LNG = 37.6173;

function toRad(deg: number) {
  return (deg * Math.PI) / 180;
}

export function calcDistanceKm(lat: number, lng: number): number {
  const R = 6371;
  const dLat = toRad(lat - USER_LAT);
  const dLng = toRad(lng - USER_LNG);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(USER_LAT)) * Math.cos(toRad(lat)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function enrichPartsWithStores(parts: Part[], stores: Store[]): CatalogPart[] {
  return parts
    .map((part) => {
      const store = stores.find((s) => s.id === part.store_id);
      if (!store) return null;
      return {
        ...part,
        store,
        distanceKm: calcDistanceKm(store.lat, store.lng),
      };
    })
    .filter((p): p is CatalogPart => p != null);
}

export function getUniqueBrands(parts: Part[]): string[] {
  return [...new Set(parts.map((p) => p.brand))].sort();
}

export function filterCatalogParts(items: CatalogPart[], filters: SearchFilters): CatalogPart[] {
  let result = [...items];

  if (filters.query) {
    const q = filters.query.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.store.name.toLowerCase().includes(q) ||
        (p.oem_number?.toLowerCase().includes(q) ?? false)
    );
  }

  if (filters.category) {
    result = result.filter((p) => p.category === filters.category);
  }

  if (filters.brand) {
    result = result.filter((p) => p.brand === filters.brand);
  }

  if (filters.minPrice != null) {
    result = result.filter((p) => p.price >= filters.minPrice!);
  }

  if (filters.maxPrice != null) {
    result = result.filter((p) => p.price <= filters.maxPrice!);
  }

  if (filters.inStock) {
    result = result.filter((p) => p.stock > 0);
  }

  if (filters.maxDistance != null) {
    result = result.filter((p) => p.distanceKm <= filters.maxDistance!);
  }

  switch (filters.sortBy) {
    case "price_asc":
      result.sort((a, b) => a.price - b.price);
      break;
    case "price_desc":
      result.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      result.sort((a, b) => b.rating - a.rating);
      break;
    case "distance":
      result.sort((a, b) => a.distanceKm - b.distanceKm);
      break;
    default:
      break;
  }

  return result;
}

export function countActiveFilters(filters: SearchFilters): number {
  let n = 0;
  if (filters.category) n++;
  if (filters.brand) n++;
  if (filters.inStock) n++;
  if (filters.minPrice != null || filters.maxPrice != null) n++;
  if (filters.maxDistance != null) n++;
  return n;
}
