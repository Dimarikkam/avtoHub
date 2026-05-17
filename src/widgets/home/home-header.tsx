"use client";

import Link from "next/link";
import { Bell, ChevronDown, MapPin } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { APP_NAME } from "@/shared/config/constants";
import { cn } from "@/shared/lib/utils";

interface HomeHeaderProps {
  city?: string;
  notificationCount?: number;
  className?: string;
}

export function HomeHeader({
  city = "Москва",
  notificationCount = 2,
  className,
}: HomeHeaderProps) {
  return (
    <header className={cn("ios-blur safe-top", className)}>
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Link
            href="/"
            prefetch
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-sm font-bold text-white shadow-ios-primary"
          >
            AH
          </Link>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{APP_NAME}</p>
            <button
              type="button"
              className="flex items-center gap-0.5 text-[15px] font-semibold"
            >
              <MapPin className="h-3.5 w-3.5 text-primary" />
              {city}
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="relative shrink-0" asChild>
          <Link href="/notifications" prefetch>
            <Bell className="h-5 w-5" />
            {notificationCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#FF3B30]" />
            )}
          </Link>
        </Button>
      </div>
    </header>
  );
}
