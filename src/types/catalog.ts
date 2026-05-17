import type { AvailabilityStatus } from "@/integrations/types";

export interface CatalogProduct {
  id: string;
  canonical_key: string;
  article: string;
  brand: string;
  title: string;
  description: string | null;
  images: string[];
  category: string | null;
  oem_number: string | null;
  best_price: number | null;
  total_stock: number;
  offers_count: number;
  offers?: ProductOffer[];
}

export interface ProductOffer {
  id: string;
  company_id: string;
  company_name: string;
  store_id: string | null;
  store_name: string | null;
  store_city: string | null;
  store_lat: number | null;
  store_lng: number | null;
  price: number;
  stock: number;
  warehouse: string | null;
  availability: AvailabilityStatus;
  delivery_days: number | null;
}

export interface CatalogSearchParams {
  query?: string;
  brand?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sortBy?: "relevance" | "price_asc" | "price_desc" | "stock" | "offers";
  page?: number;
  limit?: number;
  lat?: number;
  lng?: number;
}
