"use client";

import { List, Map, Search } from "lucide-react";
import { Input } from "@/shared/ui/input";
import { cn } from "@/shared/lib/utils";
import { useServicesStore } from "@/store/services-store";

export function ServicesToolbar() {
  const { filters, viewMode, setQuery, setViewMode } = useServicesStore();

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Название сервиса или услуги..."
          className="h-11 bg-[#F2F2F7] pl-10"
          value={filters.query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="ios-segment flex p-1">
        <button
          type="button"
          onClick={() => setViewMode("list")}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-[10px] py-2.5 text-sm font-semibold ios-press",
            viewMode === "list"
              ? "bg-white text-primary shadow-ios"
              : "text-muted-foreground"
          )}
        >
          <List className="h-4 w-4" />
          Список компаний
        </button>
        <button
          type="button"
          onClick={() => setViewMode("map")}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-[10px] py-2.5 text-sm font-semibold ios-press",
            viewMode === "map"
              ? "bg-white text-primary shadow-ios"
              : "text-muted-foreground"
          )}
        >
          <Map className="h-4 w-4" />
          Карта
        </button>
      </div>
    </div>
  );
}
