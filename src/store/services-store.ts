import { create } from "zustand";
import {
  DEFAULT_SERVICE_FILTERS,
  type ServiceFilters,
} from "@/lib/services";

type ViewMode = "list" | "map";

interface ServicesState {
  filters: ServiceFilters;
  viewMode: ViewMode;
  isFilterOpen: boolean;
  setQuery: (query: string) => void;
  setCategorySlug: (slug: string | null) => void;
  setMinRating: (rating: number | null) => void;
  setMaxDistance: (km: number | null) => void;
  setMaxPrice: (price: number | null) => void;
  setSortBy: (sort: ServiceFilters["sortBy"]) => void;
  setViewMode: (mode: ViewMode) => void;
  toggleFilterPanel: () => void;
  setFilterOpen: (open: boolean) => void;
  resetFilters: () => void;
}

export const useServicesStore = create<ServicesState>((set) => ({
  filters: DEFAULT_SERVICE_FILTERS,
  viewMode: "list",
  isFilterOpen: false,
  setQuery: (query) => set((s) => ({ filters: { ...s.filters, query } })),
  setCategorySlug: (categorySlug) =>
    set((s) => ({ filters: { ...s.filters, categorySlug } })),
  setMinRating: (minRating) =>
    set((s) => ({ filters: { ...s.filters, minRating } })),
  setMaxDistance: (maxDistance) =>
    set((s) => ({ filters: { ...s.filters, maxDistance } })),
  setMaxPrice: (maxPrice) =>
    set((s) => ({ filters: { ...s.filters, maxPrice } })),
  setSortBy: (sortBy) => set((s) => ({ filters: { ...s.filters, sortBy } })),
  setViewMode: (viewMode) => set({ viewMode }),
  toggleFilterPanel: () => set((s) => ({ isFilterOpen: !s.isFilterOpen })),
  setFilterOpen: (open) => set({ isFilterOpen: open }),
  resetFilters: () =>
    set((s) => ({
      filters: { ...DEFAULT_SERVICE_FILTERS, query: s.filters.query },
    })),
}));
