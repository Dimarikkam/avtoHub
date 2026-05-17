"use client";

import * as React from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/shared/lib/utils";
import { iosSpring } from "./motion";

export interface SearchBarProps {
  value?: string;
  onChange?: (value: string) => void;
  onSubmit?: () => void;
  onFilterClick?: () => void;
  placeholder?: string;
  showFilter?: boolean;
  autoFocus?: boolean;
  className?: string;
  large?: boolean;
}

export function SearchBar({
  value = "",
  onChange,
  onSubmit,
  onFilterClick,
  placeholder = "Поиск запчастей и сервисов...",
  showFilter = true,
  autoFocus,
  className,
  large = true,
}: SearchBarProps) {
  const [focused, setFocused] = React.useState(false);
  const height = large ? "h-[52px]" : "h-11";

  return (
    <div className={cn("flex gap-3", className)}>
      <motion.div
        layout
        transition={iosSpring}
        className={cn(
          "relative flex flex-1 items-center rounded-2xl bg-[#E5E5EA] transition-all",
          height,
          focused && "bg-white ring-2 ring-primary/20 shadow-ios"
        )}
      >
        <Search className="absolute left-4 h-5 w-5 stroke-[1.75] text-[#8E8E93]" />
        <input
          type="search"
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => e.key === "Enter" && onSubmit?.()}
          placeholder={placeholder}
          className={cn(
            "w-full bg-transparent pl-12 pr-12 text-[17px] outline-none placeholder:text-[#8E8E93]",
            height
          )}
        />
        <AnimatePresence>
          {value && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              type="button"
              onClick={() => onChange?.("")}
              className="absolute right-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#C7C7CC] text-white ios-press"
            >
              <X className="h-4 w-4 stroke-[2.5]" />
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
      {showFilter && onFilterClick && (
        <motion.button
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={onFilterClick}
          className={cn(
            "flex shrink-0 items-center justify-center rounded-2xl bg-white border border-black/[0.06] shadow-ios ios-press",
            large ? "h-[52px] w-[52px]" : "h-11 w-11"
          )}
        >
          <SlidersHorizontal className="h-5 w-5 stroke-[1.75] text-primary" />
        </motion.button>
      )}
    </div>
  );
}
