"use client";

import { Star } from "lucide-react";
import { cn } from "@/shared/lib/utils";

export interface RatingProps {
  value: number;
  max?: number;
  count?: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { star: "h-3 w-3", text: "text-xs" },
  md: { star: "h-4 w-4", text: "text-sm" },
  lg: { star: "h-5 w-5", text: "text-base" },
};

export function Rating({
  value,
  max = 5,
  count,
  size = "md",
  showValue = true,
  className,
}: RatingProps) {
  const s = sizeMap[size];

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="flex items-center">
        {Array.from({ length: max }).map((_, i) => {
          const filled = i < Math.floor(value);
          const half = !filled && i < value;
          return (
            <Star
              key={i}
              className={cn(
                s.star,
                filled || half
                  ? "fill-amber-400 text-amber-400"
                  : "fill-[#E5E5EA] text-[#E5E5EA]"
              )}
            />
          );
        })}
      </div>
      {showValue && (
        <span className={cn("font-semibold text-foreground", s.text)}>
          {value.toFixed(1)}
        </span>
      )}
      {count != null && (
        <span className={cn("text-muted-foreground", s.text)}>({count})</span>
      )}
    </div>
  );
}
