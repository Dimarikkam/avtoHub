import { create } from "zustand";
import type { CatalogSortBy, SearchFilters } from "@/types";

const defaultFilters: SearchFilters = {
  query: "",
  category: null,
  brand: null,
  minPrice: null,
  maxPrice: null,
  maxDistance: null,
  city: "Москва",
  sortBy: "relevance",
  inStock: false,
};

interface SearchState {
  filters: SearchFilters;
  isFilterOpen: boolean;
  setQuery: (query: string) => void;
  setCategory: (category: string | null) => void;
  setBrand: (brand: string | null) => void;
  setSortBy: (sortBy: CatalogSortBy) => void;
  setInStock: (inStock: boolean) => void;
  setPriceRange: (min: number | null, max: number | null) => void;
  setMaxDistance: (km: number | null) => void;
  resetFilters: () => void;
  toggleFilterPanel: () => void;
  setFilterOpen: (open: boolean) => void;
}

export const useSearchStore = create<SearchState>((set) => ({
  filters: defaultFilters,
  isFilterOpen: false,
  setQuery: (query) => set((s) => ({ filters: { ...s.filters, query } })),
  setCategory: (category) => set((s) => ({ filters: { ...s.filters, category } })),
  setBrand: (brand) => set((s) => ({ filters: { ...s.filters, brand } })),
  setSortBy: (sortBy) => set((s) => ({ filters: { ...s.filters, sortBy } })),
  setInStock: (inStock) => set((s) => ({ filters: { ...s.filters, inStock } })),
  setPriceRange: (minPrice, maxPrice) =>
    set((s) => ({ filters: { ...s.filters, minPrice, maxPrice } })),
  setMaxDistance: (maxDistance) =>
    set((s) => ({ filters: { ...s.filters, maxDistance } })),
  resetFilters: () =>
    set((s) => ({
      filters: { ...defaultFilters, query: s.filters.query },
    })),
  toggleFilterPanel: () => set((s) => ({ isFilterOpen: !s.isFilterOpen })),
  setFilterOpen: (open) => set({ isFilterOpen: open }),
}));
