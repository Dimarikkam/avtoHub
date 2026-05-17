"use client";

import { FilterChips } from "@/shared/ui/filter-chips";

interface CategoryChipsProps {
  categories: readonly string[];
  selected: string | null;
  onSelect: (category: string | null) => void;
  className?: string;
}

export function CategoryChips({
  categories,
  selected,
  onSelect,
  className,
}: CategoryChipsProps) {
  return (
    <FilterChips
      options={categories}
      selected={selected}
      onSelect={onSelect}
      className={className}
    />
  );
}
