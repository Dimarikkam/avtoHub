"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { triggerHaptic } from "@/shared/lib/haptics";
import { cn } from "@/shared/lib/utils";

export interface BottomNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

export interface BottomNavigationProps {
  items: BottomNavItem[];
  className?: string;
}

export function BottomNavigation({ items, className }: BottomNavigationProps) {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50 ios-blur border-t border-black/[0.06] safe-bottom shadow-ios-nav lg:hidden",
        className
      )}
    >
      <div className="mx-auto flex h-[62px] max-w-lg items-stretch justify-around px-2 pb-1">
        {items.map(({ href, label, icon: Icon, badge }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              onClick={() => triggerHaptic(isActive ? "light" : "selection")}
              className="relative flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 touch-manipulation"
            >
              {isActive && (
                <motion.div
                  layoutId="bottom-nav-indicator"
                  className="absolute inset-x-1 inset-y-1.5 rounded-2xl bg-[#E8F4FF]"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative flex flex-col items-center gap-0.5">
                <span className="relative">
                  <Icon
                    className={cn(
                      "h-6 w-6 stroke-[1.75]",
                      isActive ? "text-primary" : "text-[#8E8E93]"
                    )}
                  />
                  {badge != null && badge > 0 && (
                    <span className="absolute -right-2.5 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                      {badge > 9 ? "9+" : badge}
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    "text-[10px] font-medium leading-none",
                    isActive ? "text-primary" : "text-[#8E8E93]"
                  )}
                >
                  {label}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
