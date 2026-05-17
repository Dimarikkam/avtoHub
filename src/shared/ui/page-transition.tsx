"use client";

import { cn } from "@/shared/lib/utils";

/** Instant page shell — no route transition delay */
export function PageTransition({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn(className)}>{children}</div>;
}
