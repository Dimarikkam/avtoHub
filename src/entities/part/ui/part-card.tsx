"use client";

import { CatalogProductCard } from "@/features/catalog/ui/catalog-product-card";
import type { CatalogProduct } from "@/types/catalog";
import type { Part } from "@/types";

interface PartCardProps {
  part: Part;
  index?: number;
}

/** @deprecated Use CatalogProductCard with CatalogProduct from /api/catalog */
export function PartCard({ part }: PartCardProps) {
  const item: CatalogProduct = {
    id: part.id,
    canonical_key: `${part.brand}|${part.oem_number ?? part.name}`,
    article: part.oem_number ?? "",
    brand: part.brand,
    title: part.name,
    description: part.description,
    images: part.image_url ? [part.image_url] : [],
    category: part.category,
    oem_number: part.oem_number,
    best_price: part.price,
    total_stock: part.stock,
    offers_count: 1,
  };
  return <CatalogProductCard item={item} />;
}
