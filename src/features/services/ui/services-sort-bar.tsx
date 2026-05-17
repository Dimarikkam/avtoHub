"use client";

import { SlidersHorizontal } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { useServicesStore } from "@/store/services-store";
import { countActiveServiceFilters } from "@/lib/services";
import type { ServiceFilters } from "@/lib/services";

const SORT_OPTIONS: { value: ServiceFilters["sortBy"]; label: string }[] = [
  { value: "relevance", label: "Популярные" },
  { value: "rating", label: "Рейтинг" },
  { value: "distance", label: "Ближе" },
  { value: "price_asc", label: "Дешевле" },
];

export function ServicesSortBar() {
  const { filters, setSortBy, toggleFilterPanel } = useServicesStore();
  const activeCount = countActiveServiceFilters(filters);

  return (
    <div className="flex items-center gap-2">
      <div className="flex flex-1 gap-2 overflow-x-auto scrollbar-hide">
        {SORT_OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => setSortBy(value)}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ios-press",
              filters.sortBy === value
                ? "bg-primary text-primary-foreground"
                : "bg-white text-foreground shadow-ios border border-black/[0.04]"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="relative shrink-0">
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 rounded-full"
          onClick={toggleFilterPanel}
        >
          <SlidersHorizontal className="h-4 w-4" />
        </Button>
        {activeCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
            {activeCount}
          </span>
        )}
      </div>
    </div>
  );
}
