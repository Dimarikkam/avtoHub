"use client";

import type { ReactNode } from "react";
import { LayoutGrid } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { ServiceCategory } from "@/types";
import { getCategoryIcon } from "../lib/category-icons";

interface ServicesCategoryTabsProps {
  categories: ServiceCategory[];
  activeSlug: string | null;
  onSelect: (slug: string | null) => void;
  counts?: Record<string, number>;
}

export function ServicesCategoryTabs({
  categories,
  activeSlug,
  onSelect,
  counts,
}: ServicesCategoryTabsProps) {
  return (
    <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-1 px-1">
      <CategoryTab
        label="Все"
        active={activeSlug === null}
        onClick={() => onSelect(null)}
        icon={<LayoutGrid className="h-6 w-6" />}
      />

      {categories.map((cat) => {
        const Icon = getCategoryIcon(cat.slug);
        const active = activeSlug === cat.slug;
        return (
          <CategoryTab
            key={cat.slug}
            label={cat.name}
            active={active}
            onClick={() => onSelect(active ? null : cat.slug)}
            icon={<Icon className="h-6 w-6" />}
            badge={counts?.[cat.slug]}
          />
        );
      })}
    </div>
  );
}

function CategoryTab({
  label,
  active,
  onClick,
  icon,
  badge,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  badge?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative flex w-[72px] shrink-0 flex-col items-center gap-1.5 ios-press",
        active ? "opacity-100" : "opacity-75"
      )}
    >
      <span
        className={cn(
          "flex h-14 w-14 items-center justify-center rounded-2xl transition-colors",
          active
            ? "bg-primary text-primary-foreground shadow-ios"
            : "bg-white text-foreground shadow-ios border border-black/[0.04]"
        )}
      >
        {icon}
      </span>
      <span
        className={cn(
          "max-w-[72px] truncate text-center text-[11px] font-semibold leading-tight",
          active ? "text-primary" : "text-muted-foreground"
        )}
      >
        {label}
      </span>
      {badge != null && badge > 0 && (
        <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF3B30] px-1 text-[9px] font-bold text-white">
          {badge}
        </span>
      )}
    </button>
  );
}
