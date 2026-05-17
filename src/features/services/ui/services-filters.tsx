"use client";

import { FilterSheet } from "@/shared/ui/filter-sheet";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { useServicesStore } from "@/store/services-store";
import { SERVICE_CATEGORIES } from "@/shared/config/service-categories";
import { cn } from "@/shared/lib/utils";

const DISTANCE_OPTIONS = [
  { label: "Любое", value: null },
  { label: "до 3 км", value: 3 },
  { label: "до 5 км", value: 5 },
  { label: "до 10 км", value: 10 },
  { label: "до 20 км", value: 20 },
] as const;

const RATING_OPTIONS = [
  { label: "Любой", value: null },
  { label: "4.0+", value: 4 },
  { label: "4.5+", value: 4.5 },
  { label: "4.8+", value: 4.8 },
] as const;

function FilterForm() {
  const {
    filters,
    setCategorySlug,
    setMinRating,
    setMaxDistance,
    setMaxPrice,
    setSortBy,
  } = useServicesStore();

  return (
    <div className="space-y-5">
      <section>
        <p className="mb-2 text-sm font-medium text-muted-foreground">Категория</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategorySlug(null)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium ios-press",
              filters.categorySlug === null
                ? "bg-primary text-primary-foreground"
                : "bg-[#F2F2F7]"
            )}
          >
            Все
          </button>
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setCategorySlug(cat.slug)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium ios-press",
                filters.categorySlug === cat.slug
                  ? "bg-primary text-primary-foreground"
                  : "bg-[#F2F2F7]"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </section>

      <section>
        <p className="mb-2 text-sm font-medium text-muted-foreground">Рейтинг</p>
        <div className="flex flex-wrap gap-2">
          {RATING_OPTIONS.map(({ label, value }) => (
            <button
              key={label}
              type="button"
              onClick={() => setMinRating(value)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium ios-press",
                filters.minRating === value
                  ? "bg-primary text-primary-foreground"
                  : "bg-[#F2F2F7]"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <p className="mb-2 text-sm font-medium text-muted-foreground">Расстояние</p>
        <div className="flex flex-wrap gap-2">
          {DISTANCE_OPTIONS.map(({ label, value }) => (
            <button
              key={label}
              type="button"
              onClick={() => setMaxDistance(value)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium ios-press",
                filters.maxDistance === value
                  ? "bg-primary text-primary-foreground"
                  : "bg-[#F2F2F7]"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <p className="mb-2 text-sm font-medium text-muted-foreground">Цена до, ₽</p>
        <Input
          type="number"
          placeholder="Макс. цена"
          value={filters.maxPrice ?? ""}
          onChange={(e) =>
            setMaxPrice(e.target.value ? Number(e.target.value) : null)
          }
        />
      </section>

      <section>
        <p className="mb-2 text-sm font-medium text-muted-foreground">Сортировка</p>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ["relevance", "Популярные"],
              ["rating", "Рейтинг"],
              ["distance", "Ближе"],
              ["price_asc", "Дешевле"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setSortBy(value)}
              className={cn(
                "rounded-xl px-3 py-2 text-xs font-medium ios-press",
                filters.sortBy === value
                  ? "bg-primary text-primary-foreground"
                  : "bg-[#F2F2F7]"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export function ServicesFilters() {
  const { isFilterOpen, resetFilters, setFilterOpen } = useServicesStore();

  return (
    <>
      <div className="hidden lg:block rounded-xl bg-white p-4 shadow-ios border border-black/[0.04]">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold">Фильтры</h3>
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            Сбросить
          </Button>
        </div>
        <FilterForm />
      </div>

      <FilterSheet
        open={isFilterOpen}
        onOpenChange={setFilterOpen}
        onReset={resetFilters}
      >
        <FilterForm />
      </FilterSheet>
    </>
  );
}
