"use client";

import { cn } from "@/shared/lib/utils";
import { PullToRefresh } from "./pull-to-refresh";
import { StickyHeader } from "./sticky-header";

export interface MobileScreenProps {
  title?: string;
  subtitle?: string;
  onRefresh?: () => Promise<void> | void;
  sticky?: boolean;
  className?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

export function MobileScreen({
  title,
  subtitle,
  onRefresh,
  sticky = true,
  className,
  headerAction,
  children,
}: MobileScreenProps) {
  const header =
    title || subtitle ? (
      <StickyHeader sticky={sticky} className="mb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {title && <h1 className="ios-large-title">{title}</h1>}
            {subtitle && <p className="ios-subhead mt-1">{subtitle}</p>}
          </div>
          {headerAction}
        </div>
      </StickyHeader>
    ) : null;

  const body = (
    <>
      {header}
      <div className="space-y-5">{children}</div>
    </>
  );

  if (onRefresh) {
    return (
      <PullToRefresh onRefresh={onRefresh} className={className}>
        {body}
      </PullToRefresh>
    );
  }

  return <div className={cn(className)}>{body}</div>;
}
