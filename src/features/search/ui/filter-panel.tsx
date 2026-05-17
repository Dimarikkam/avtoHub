"use client";

import { FilterSheet } from "@/shared/ui/filter-sheet";
import { FilterChips } from "@/shared/ui/filter-chips";
import { Button } from "@/shared/ui/button";
import { PART_CATEGORIES } from "@/shared/config/constants";
import { useSearchStore } from "@/store/search-store";
import { cn } from "@/shared/lib/utils";

const SORT_OPTIONS = [
  ["relevance", "По релевантности"],
  ["price_asc", "Дешевле"],
  ["price_desc", "Дороже"],
  ["rating", "По рейтингу"],
] as const;

export function FilterPanel() {
  const {
    isFilterOpen,
    filters,
    setCategory,
    setSortBy,
    setInStock,
    resetFilters,
    toggleFilterPanel,
  } = useSearchStore();

  return (
    <>
      {/* Desktop inline panel */}
      <div className="hidden md:block rounded-xl bg-white p-4 shadow-ios border border-black/[0.04]">
        <FilterPanelContent
          filters={filters}
          setCategory={setCategory}
          setSortBy={setSortBy}
          setInStock={setInStock}
          resetFilters={resetFilters}
        />
      </div>

      {/* Mobile sheet */}
      <FilterSheet
        open={isFilterOpen}
        onOpenChange={toggleFilterPanel}
        onReset={resetFilters}
      >
        <FilterPanelContent
          filters={filters}
          setCategory={setCategory}
          setSortBy={setSortBy}
          setInStock={setInStock}
          resetFilters={resetFilters}
        />
      </FilterSheet>
    </>
  );
}

function FilterPanelContent({
  filters,
  setCategory,
  setSortBy,
  setInStock,
}: {
  filters: ReturnType<typeof useSearchStore.getState>["filters"];
  setCategory: (c: string | null) => void;
  setSortBy: (s: typeof filters.sortBy) => void;
  setInStock: (v: boolean) => void;
  resetFilters: () => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-medium text-muted-foreground">Категория</p>
        <FilterChips
          options={PART_CATEGORIES}
          selected={filters.category}
          onSelect={setCategory}
        />
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-muted-foreground">Сортировка</p>
        <div className="grid grid-cols-2 gap-2">
          {SORT_OPTIONS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setSortBy(value)}
              className={cn(
                "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ios-press",
                filters.sortBy === value
                  ? "bg-primary text-primary-foreground shadow-ios"
                  : "bg-[#F2F2F7] hover:bg-[#E5E5EA]"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-3 rounded-xl bg-[#F2F2F7] p-4 cursor-pointer ios-press">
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
