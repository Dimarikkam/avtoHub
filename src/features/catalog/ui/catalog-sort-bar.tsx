"use client";

import { ArrowUpDown } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useSearchStore } from "@/store/search-store";
import type { CatalogSortBy } from "@/types";

const SORT_OPTIONS: { value: CatalogSortBy; label: string }[] = [
  { value: "relevance", label: "Популярные" },
  { value: "price_asc", label: "Дешевле" },
  { value: "price_desc", label: "Дороже" },
  { value: "rating", label: "Рейтинг" },
  { value: "distance", label: "Ближе" },
];

export function CatalogSortBar() {
  const { filters, setSortBy } = useSearchStore();

  return (
    <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5">
      <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground">
        <ArrowUpDown className="h-3.5 w-3.5" />
        Сортировка
      </span>
      {SORT_OPTIONS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          onClick={() => setSortBy(value)}
          className={cn(
            "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ios-press",
            filters.sortBy === value
              ? "bg-primary text-primary-foreground shadow-ios"
              : "bg-white text-foreground shadow-ios border border-black/[0.04]"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
