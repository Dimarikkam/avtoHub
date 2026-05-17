"use client";

import { SlidersHorizontal } from "lucide-react";
import { SearchBar } from "@/features/search/ui/search-bar";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { useSearchStore } from "@/store/search-store";
import { countActiveFilters } from "@/lib/catalog";

export function CatalogToolbar() {
  const { filters, toggleFilterPanel } = useSearchStore();
  const activeCount = countActiveFilters(filters);

  return (
    <div className="space-y-3">
      <SearchBar showFilters={false} />
      <div className="flex items-center gap-2 lg:hidden">
        <Button
          variant="outline"
          className="flex-1 h-11 gap-2"
          onClick={toggleFilterPanel}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Фильтры
          {activeCount > 0 && (
            <Badge className="h-5 min-w-5 px-1.5">{activeCount}</Badge>
          )}
        </Button>
      </div>
    </div>
  );
}
