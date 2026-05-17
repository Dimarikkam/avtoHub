"use client";

import { useMemo, useState, useEffect, useCallback } from "react";
import { Wrench } from "lucide-react";
import { ServicesCategoryTabs } from "./services-category-tabs";
import { ServicesToolbar } from "./services-toolbar";
import { ServicesSortBar } from "./services-sort-bar";
import { ServicesFilters } from "./services-filters";
import { ServiceListCard } from "./service-list-card";
import { ServicesMapView } from "./services-map-view";
import { EmptyState } from "@/shared/ui/empty-state";
import { MobileScreen } from "@/shared/ui/mobile-screen";
import { SERVICE_CATEGORIES } from "@/shared/config/service-categories";
import { fetchServices } from "@/lib/api-services";
import { enrichServices, filterServices } from "@/lib/services";
import { useServicesStore } from "@/store/services-store";
import { useRefreshing } from "@/hooks/use-refreshing";
import type { AutoService } from "@/types";

export function ServicesScreen() {
  const { filters, viewMode, setCategorySlug, resetFilters } = useServicesStore();
  const [mapSelectedId, setMapSelectedId] = useState<string | null>(null);
  const [services, setServices] = useState<AutoService[]>([]);
  const { refresh } = useRefreshing();

  const load = useCallback(async () => {
    const data = await fetchServices({ limit: 100 });
    setServices(data);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const catalogServices = useMemo(
    () =>
      enrichServices(
        services,
        SERVICE_CATEGORIES.map((c) => ({ ...c, icon: c.icon }))
      ),
    [services]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of catalogServices) {
      counts[s.category.slug] = (counts[s.category.slug] ?? 0) + 1;
    }
    return counts;
  }, [catalogServices]);

  const filtered = useMemo(
    () => filterServices(catalogServices, filters),
    [catalogServices, filters]
  );

  const activeCategoryName =
    SERVICE_CATEGORIES.find((c) => c.slug === filters.categorySlug)?.name ?? "Все категории";

  return (
    <MobileScreen
      title="Автосервисы"
      subtitle={`${filtered.length} сервисов`}
      onRefresh={async () => {
        await refresh();
        await load();
      }}
    >
      <ServicesToolbar />

      <section className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Категории
        </p>
        <ServicesCategoryTabs
          categories={[...SERVICE_CATEGORIES]}
          activeSlug={filters.categorySlug}
          onSelect={setCategorySlug}
          counts={categoryCounts}
        />
      </section>

      <ServicesSortBar />

      <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-6 lg:items-start">
        <ServicesFilters />

        <div className="min-w-0 space-y-3">
          <p className="text-sm font-semibold">
            {activeCategoryName}
            <span className="ml-1.5 font-normal text-muted-foreground">· {filtered.length}</span>
          </p>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Wrench}
              title="Сервисы не найдены"
              description="Данные загружаются из базы. Добавьте сервисы в Supabase."
              actionLabel="Сбросить фильтры"
              onAction={resetFilters}
            />
          ) : viewMode === "map" ? (
            <ServicesMapView
              services={filtered}
              selectedId={mapSelectedId}
              onSelect={setMapSelectedId}
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((service) => (
                <ServiceListCard key={service.id} service={service} />
              ))}
            </div>
          )}
        </div>
      </div>
    </MobileScreen>
  );
}
