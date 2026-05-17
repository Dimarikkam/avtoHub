"use client";

import Link from "next/link";
import { CatalogProductCard } from "@/features/catalog/ui/catalog-product-card";
import type { CatalogProduct } from "@/types/catalog";

interface PopularProductsProps {
  initialProducts: CatalogProduct[];
}

export function PopularProducts({ initialProducts }: PopularProductsProps) {
  if (initialProducts.length === 0) return null;

  return (
    <section>
      <div className="mb-3 flex items-center justify-between px-4 lg:px-0">
        <h2 className="text-lg font-semibold">Популярные запчасти</h2>
        <Link href="/catalog" prefetch className="text-sm font-medium text-primary">
          Все
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 px-4 lg:px-0">
        {initialProducts.map((item, index) => (
          <CatalogProductCard key={item.id} item={item} priority={index < 4} />
        ))}
      </div>
    </section>
  );
}
