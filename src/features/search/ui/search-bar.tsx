"use client";

import { SearchBar as UISearchBar } from "@/shared/ui/search-bar";
import { useSearchStore } from "@/store/search-store";
import { useRouter } from "next/navigation";

interface SearchBarFeatureProps {
  autoFocus?: boolean;
  showFilters?: boolean;
}

export function SearchBar({ autoFocus, showFilters = true }: SearchBarFeatureProps) {
  const router = useRouter();
  const { filters, setQuery, toggleFilterPanel } = useSearchStore();

  return (
    <UISearchBar
      autoFocus={autoFocus}
      value={filters.query}
      onChange={setQuery}
      onSubmit={() => router.push("/catalog")}
      onFilterClick={showFilters ? toggleFilterPanel : undefined}
      showFilter={showFilters}
    />
  );
}
