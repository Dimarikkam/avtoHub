"use client";

import Link from "next/link";
import {
  Droplets,
  Package,
  Paintbrush,
  Settings2,
  Wrench,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface CategoryItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href: string;
  color: string;
  bg: string;
}

const CATEGORIES: CategoryItem[] = [
  { id: "parts", label: "Запчасти", icon: Package, href: "/catalog", color: "text-[#007AFF]", bg: "bg-[#E8F4FF]" },
  { id: "services", label: "Сервисы", icon: Wrench, href: "/services", color: "text-[#5856D6]", bg: "bg-[#F0EEFF]" },
  { id: "oils", label: "Масла", icon: Droplets, href: "/catalog", color: "text-[#FF9500]", bg: "bg-[#FFF4E5]" },
  { id: "electric", label: "Электрика", icon: Zap, href: "/catalog", color: "text-[#FFCC00]", bg: "bg-[#FFFAE5]" },
  { id: "suspension", label: "Подвеска", icon: Settings2, href: "/catalog", color: "text-[#34C759]", bg: "bg-[#E8F9ED]" },
  { id: "body", label: "Кузов", icon: Paintbrush, href: "/services", color: "text-[#FF2D55]", bg: "bg-[#FFE8ED]" },
];

export function QuickCategories() {
  return (
    <section className="px-4">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          return (
            <Link
              key={cat.id}
              href={cat.href}
              prefetch
              className="ios-card flex flex-col items-center gap-2.5 p-4 ios-press"
            >
              <div
                className={cn(
                  "flex h-14 w-14 items-center justify-center rounded-2xl",
                  cat.bg
                )}
              >
                <Icon className={cn("h-7 w-7 stroke-[1.75]", cat.color)} />
              </div>
              <span className="text-center text-[11px] font-semibold leading-tight text-[#1C1C1E] sm:text-xs">
                {cat.label}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
