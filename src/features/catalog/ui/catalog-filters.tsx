"use client";

import { FilterSheet } from "@/shared/ui/filter-sheet";
import { FilterChips } from "@/shared/ui/filter-chips";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { PART_CATEGORIES } from "@/shared/config/constants";
import { useSearchStore } from "@/store/search-store";
import { cn } from "@/shared/lib/utils";

const DISTANCE_OPTIONS = [
  { label: "Любое", value: null },
  { label: "до 3 км", value: 3 },
  { label: "до 5 км", value: 5 },
  { label: "до 10 км", value: 10 },
  { label: "до 20 км", value: 20 },
] as const;

interface CatalogFiltersProps {
  brands: string[];
}

export function CatalogFilters({ brands }: CatalogFiltersProps) {
  const {
    isFilterOpen,
    filters,
    setCategory,
    setBrand,
    setInStock,
    setPriceRange,
    setMaxDistance,
    resetFilters,
    setFilterOpen,
  } = useSearchStore();

  const content = (
    <FilterForm
      filters={filters}
      brands={brands}
      setCategory={setCategory}
      setBrand={setBrand}
      setInStock={setInStock}
      setPriceRange={setPriceRange}
      setMaxDistance={setMaxDistance}
    />
  );

  return (
    <>
      <div className="hidden lg:block rounded-xl bg-white p-4 shadow-ios border border-black/[0.04]">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold">Фильтры</h3>
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            Сбросить
          </Button>
        </div>
        {content}
      </div>

      <FilterSheet
        open={isFilterOpen}
        onOpenChange={setFilterOpen}
        onReset={resetFilters}
      >
        {content}
      </FilterSheet>
    </>
  );
}

function FilterForm({
  filters,
  brands,
  setCategory,
  setBrand,
  setInStock,
  setPriceRange,
  setMaxDistance,
}: {
  filters: ReturnType<typeof useSearchStore.getState>["filters"];
  brands: string[];
  setCategory: (c: string | null) => void;
  setBrand: (b: string | null) => void;
  setInStock: (v: boolean) => void;
  setPriceRange: (min: number | null, max: number | null) => void;
  setMaxDistance: (km: number | null) => void;
}) {
  return (
    <div className="space-y-5">
      <section>
        <p className="mb-2 text-sm font-medium text-muted-foreground">Категория</p>
        <FilterChips options={PART_CATEGORIES} selected={filters.category} onSelect={setCategory} />
      </section>

      <section>
        <p className="mb-2 text-sm font-medium text-muted-foreground">Бренд</p>
        <FilterChips options={brands} selected={filters.brand} onSelect={setBrand} />
      </section>

      <section>
        <p className="mb-2 text-sm font-medium text-muted-foreground">Цена, ₽</p>
        <div className="flex gap-2">
          <Input
            type="number"
            placeholder="От"
            value={filters.minPrice ?? ""}
            onChange={(e) =>
              setPriceRange(
                e.target.value ? Number(e.target.value) : null,
                filters.maxPrice
              )
            }
          />
          <Input
            type="number"
            placeholder="До"
            value={filters.maxPrice ?? ""}
            onChange={(e) =>
              setPriceRange(
                filters.minPrice,
                e.target.value ? Number(e.target.value) : null
              )
            }
          />
        </div>
      </section>

      <section>
        <p className="mb-2 text-sm font-medium text-muted-foreground">Расстояние до магазина</p>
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

      <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#F2F2F7] p-4 ios-press">
        <input
          type="checkbox"
          checked={filters.inStock}
          onChange={(e) => setInStock(e.target.checked)}
          className="h-5 w-5 rounded-md accent-primary"
        />
        <span className="text-sm font-medium">Только в наличии</span>
      </label>
    </div>
  );
}
