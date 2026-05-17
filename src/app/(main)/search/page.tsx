"use client";

import { useEffect, useState, useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import { SearchBar } from "@/features/search/ui/search-bar";
import { FilterPanel } from "@/features/search/ui/filter-panel";
import { CatalogProductCard } from "@/features/catalog/ui/catalog-product-card";
import { ServiceCard } from "@/entities/service/ui/service-card";
import { fetchCatalogProducts } from "@/lib/api-client";
import { fetchServices } from "@/lib/api-services";
import { useSearchStore } from "@/store/search-store";
import { MobileScreen } from "@/shared/ui/mobile-screen";
import { useRefreshing } from "@/hooks/use-refreshing";
import { triggerHaptic } from "@/shared/lib/haptics";
import type { CatalogProduct } from "@/types/catalog";
import type { AutoService } from "@/types";

export default function SearchPage() {
  const { filters } = useSearchStore();
  const { refresh } = useRefreshing();
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [services, setServices] = useState<AutoService[]>([]);

  useEffect(() => {
    void Promise.all([
      fetchCatalogProducts({
        q: filters.query || undefined,
        brand: filters.brand ?? undefined,
        category: filters.category ?? undefined,
        limit: 48,
      }).then((r) => setProducts(r.data)),
      fetchServices({ query: filters.query || undefined, limit: 24 }).then(setServices),
    ]);
  }, [filters]);

  const serviceCount = useMemo(() => services.length, [services]);

  return (
    <MobileScreen
      title="Поиск"
      subtitle="Запчасти из 1С · автосервисы"
      onRefresh={refresh}
    >
      <SearchBar autoFocus />
      <FilterPanel />

      <Tabs defaultValue="parts" onValueChange={() => triggerHaptic("selection")}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="parts">Запчасти ({products.length})</TabsTrigger>
          <TabsTrigger value="services">Сервисы ({serviceCount})</TabsTrigger>
        </TabsList>
        <TabsContent value="parts" className="mt-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((item) => (
              <CatalogProductCard key={item.id} item={item} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="services" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2">
            {services.map((service, i) => (
              <ServiceCard key={service.id} service={service} index={i} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </MobileScreen>
  );
}
