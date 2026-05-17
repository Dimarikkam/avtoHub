"use client";

import Link from "next/link";
import { Bell, MapPin, Search, ShoppingCart } from "lucide-react";
import { APP_NAME } from "@/shared/config/constants";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";
import { useCartStore } from "@/store/cart-store";

interface HeaderProps {
  title?: string;
  showSearch?: boolean;
  compact?: boolean;
  className?: string;
}

export function Header({
  title,
  showSearch = true,
  compact = false,
  className,
}: HeaderProps) {
  const cartCount = useCartStore((s) => s.itemCount());

  return (
    <header
      className={cn(
        "sticky top-0 z-40 ios-blur border-b border-black/[0.04] safe-top",
        className
      )}
    >
      <div
        className={cn(
          "mx-auto flex w-full max-w-lg items-center justify-between gap-2 px-4 lg:max-w-7xl lg:gap-3 lg:px-6",
          compact ? "h-12" : "h-14 lg:h-16"
        )}
      >
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white shadow-ios">
            AH
          </div>
          <span className="hidden text-[17px] font-semibold min-[400px]:block lg:inline">
            {title ?? APP_NAME}
          </span>
        </Link>

        {showSearch && (
          <>
            <Link
              href="/search"
              className="hidden min-[400px]:flex flex-1 items-center gap-2 rounded-xl bg-[#E5E5EA] px-3 py-2.5 text-[15px] text-muted-foreground transition-colors active:bg-[#D1D1D6] lg:max-w-md"
            >
              <Search className="h-[18px] w-[18px] shrink-0" />
              <span className="truncate">Поиск...</span>
            </Link>
            <Button variant="secondary" size="icon" className="min-[400px]:hidden shrink-0" asChild>
              <Link href="/search" aria-label="Поиск">
                <Search className="h-5 w-5" />
              </Link>
            </Button>
          </>
        )}

        <div className="flex shrink-0 items-center gap-0.5">
          <Button variant="ghost" size="icon" className="hidden lg:flex" asChild>
            <Link href="/services">
              <MapPin className="h-5 w-5" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="relative" asChild>
            <Link href="/cart">
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>
          </Button>
          <Button variant="ghost" size="icon" asChild>
            <Link href="/notifications">
              <Bell className="h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
