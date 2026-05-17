"use client";

import { cn } from "@/shared/lib/utils";

export interface StickyHeaderProps {
  children: React.ReactNode;
  sticky?: boolean;
  className?: string;
}

export function StickyHeader({ children, sticky = true, className }: StickyHeaderProps) {
  return (
    <div
      className={cn(
        sticky &&
          "sticky top-0 z-30 -mx-4 px-4 py-3 lg:static lg:mx-0 lg:px-0 lg:py-0",
        sticky &&
          "ios-blur border-b border-black/[0.04] lg:border-0 lg:bg-transparent",
        className
      )}
    >
      {children}
    </div>
  );
}
