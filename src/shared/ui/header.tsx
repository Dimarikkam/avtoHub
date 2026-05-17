"use client";

import Link from "next/link";
import { Bell, ChevronLeft, MapPin } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { Button } from "./button";
import { SearchBar } from "./search-bar";

export interface HeaderProps {
  title?: string;
  logo?: React.ReactNode;
  showSearch?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onSearchSubmit?: () => void;
  onFilterClick?: () => void;
  showBack?: boolean;
  backHref?: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  className?: string;
}

export function Header({
  title = "AutoHub",
  logo,
  showSearch = false,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  onFilterClick,
  showBack,
  backHref,
  onBack,
  rightAction,
  className,
}: HeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 ios-blur border-b border-black/[0.04] safe-top",
        className
      )}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3 md:px-6">
        <div className="flex h-11 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            {showBack && (
              <Button variant="ghost" size="icon" className="shrink-0" asChild={!!backHref} onClick={onBack}>
                {backHref ? (
                  <Link href={backHref}>
                    <ChevronLeft className="h-5 w-5" />
                  </Link>
                ) : (
                  <ChevronLeft className="h-5 w-5" />
                )}
              </Button>
            )}
            <Link href="/" className="flex min-w-0 items-center gap-2.5">
              {logo ?? (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white shadow-ios">
                  AH
                </div>
              )}
              <span className="truncate text-[17px] font-semibold">{title}</span>
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {rightAction ?? (
              <>
                <Button variant="ghost" size="icon" className="hidden sm:flex" asChild>
                  <Link href="/services">
                    <MapPin className="h-5 w-5" />
                  </Link>
                </Button>
                <Button variant="ghost" size="icon">
                  <Bell className="h-5 w-5" />
                </Button>
              </>
            )}
          </div>
        </div>

        {showSearch && (
          <SearchBar
            value={searchValue}
            onChange={onSearchChange}
            onSubmit={onSearchSubmit}
            onFilterClick={onFilterClick}
          />
        )}
      </div>
    </header>
  );
}
