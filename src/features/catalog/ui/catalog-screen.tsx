"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { Package } from "lucide-react";
import { CategoryChips } from "./category-chips";
import { CatalogFilters } from "./catalog-filters";
import { CatalogToolbar } from "./catalog-toolbar";
import { CatalogSortBar } from "./catalog-sort-bar";
import { CatalogProductCard } from "./catalog-product-card";
import { EmptyState } from "@/shared/ui/empty-state";
import { MobileScreen } from "@/shared/ui/mobile-screen";
import { PART_CATEGORIES } from "@/shared/config/constants";
import { fetchCatalogProducts } from "@/lib/api-client";
import type { CatalogProduct } from "@/types/catalog";
import { useSearchStore } from "@/store/search-store";
import { useRefreshing } from "@/hooks/use-refreshing";
import { useDebounce } from "@/hooks/use-debounce";

interface CatalogScreenProps {
  initialCategory?: string | null;
}

export function CatalogScreen({ initialCategory = null }: CatalogScreenProps) {
  const { filters, setCategory, resetFilters } = useSearchStore();
  const debouncedFilters = useDebounce(filters, 280);
  const { refresh } = useRefreshing();
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isFirstLoad = useRef(true);

  const load = useCallback(async (showFullLoading: boolean) => {
    if (showFullLoading) setLoading(true);
    setError(null);
    try {
      const result = await fetchCatalogProducts({
        q: debouncedFilters.query || undefined,
        brand: debouncedFilters.brand ?? undefined,
        category: debouncedFilters.category ?? undefined,
        minPrice: debouncedFilters.minPrice ?? undefined,
        maxPrice: debouncedFilters.maxPrice ?? undefined,
        inStock: debouncedFilters.inStock || undefined,
        sortBy: debouncedFilters.sortBy === "distance" ? "offers" : debouncedFilters.sortBy,
        limit: 48,
      });
      setProducts(result.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка загрузки каталога");
      if (showFullLoading) setProducts([]);
    } finally {
      setLoading(false);
      isFirstLoad.current = false;
    }
  }, [debouncedFilters]);

  useEffect(() => {
    if (initialCategory) setCategory(initialCategory);
  }, [initialCategory, setCategory]);

  useEffect(() => {
    void load(isFirstLoad.current);
  }, [load]);

  const brands = [...new Set(products.map((p) => p.brand))].sort();

  return (
    <MobileScreen
      title="Каталог запчастей"
      subtitle={loading && products.length === 0 ? "Загрузка…" : `${products.length} товаров из 1С`}
      onRefresh={async () => {
        await refresh();
        await load(true);
      }}
    >
      <CatalogToolbar />
      <CategoryChips
        categories={PART_CATEGORIES}
        selected={filters.category}
        onSelect={setCategory}
      />
      <CatalogSortBar />
      <CatalogFilters brands={brands} />

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
      )}

      {loading && products.length === 0 ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-white/80" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Каталог пуст"
          description="Товары синхронизируются из 1С компаний-партнёров."
          actionLabel="Сбросить фильтры"
          onAction={resetFilters}
        />
      ) : (
        <div
          className={`grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4 transition-opacity ${loading ? "opacity-60" : ""}`}
        >
          {products.map((item, index) => (
            <CatalogProductCard key={item.id} item={item} priority={index < 6} />
          ))}
        </div>
      )}
    </MobileScreen>
  );
}
