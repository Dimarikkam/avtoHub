"use client";

import { motion } from "framer-motion";
import { triggerHaptic } from "@/shared/lib/haptics";
import { cn } from "@/shared/lib/utils";
import { iosSpring } from "./motion";

export interface FilterChipsProps {
  options: readonly string[];
  selected: string | null;
  onSelect: (value: string | null) => void;
  showAll?: boolean;
  allLabel?: string;
  className?: string;
}

export function FilterChips({
  options,
  selected,
  onSelect,
  showAll = true,
  allLabel = "Все",
  className,
}: FilterChipsProps) {
  const items = showAll ? [null, ...options] : [...options];

  return (
    <div className={cn("flex gap-2.5 overflow-x-auto scrollbar-hide py-1", className)}>
      {items.map((option) => {
        const isActive = selected === option;
        const label = option ?? allLabel;
        return (
          <motion.button
            key={label}
            type="button"
            layout
            transition={iosSpring}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              triggerHaptic("selection");
              onSelect(option);
            }}
            className={cn(
              "shrink-0 rounded-full px-5 py-2.5 text-[15px] font-semibold transition-colors ios-press",
              isActive
                ? "bg-primary text-white shadow-ios-primary"
                : "bg-white text-[#1C1C1E] border border-black/[0.06] shadow-ios"
            )}
          >
            {label}
          </motion.button>
        );
      })}
    </div>
  );
}
