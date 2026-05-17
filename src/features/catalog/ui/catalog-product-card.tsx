"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Store } from "lucide-react";
import { Card } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import { Price } from "@/shared/ui/price";
import { cn } from "@/shared/lib/utils";
import type { CatalogProduct } from "@/types/catalog";
import { useFavoritesStore } from "@/store/favorites-store";

interface CatalogProductCardProps {
  item: CatalogProduct;
  priority?: boolean;
}

export function CatalogProductCard({ item, priority = false }: CatalogProductCardProps) {
  const { isFavorite, toggle } = useFavoritesStore();
  const favorited = isFavorite(item.id);
  const inStock = item.total_stock > 0;
  const image = item.images[0];

  return (
    <Card className="ios-card flex h-full flex-col overflow-hidden border-0 shadow-none">
      <Link href={`/parts/${item.id}`} prefetch className="relative block aspect-[4/3] bg-[#F2F2F7]">
        {image && (
          <Image
            src={image}
            alt={item.title}
            fill
            priority={priority}
            loading={priority ? undefined : "lazy"}
            className="object-cover"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        )}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggle(item.id, "part");
          }}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-ios"
        >
          <Heart
            className={cn(
              "h-4 w-4",
              favorited ? "fill-red-500 text-red-500" : "text-muted-foreground"
            )}
          />
        </button>
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {inStock ? (
            item.total_stock <= 5 ? (
              <Badge variant="warning">Осталось {item.total_stock}</Badge>
            ) : (
              <Badge variant="success">В наличии</Badge>
            )
          ) : (
            <Badge variant="secondary">Нет в наличии</Badge>
          )}
          {item.offers_count > 1 && (
            <Badge variant="secondary">{item.offers_count} продавцов</Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <Link href={`/parts/${item.id}`}>
          <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug hover:text-primary">
            {item.title}
          </h3>
        </Link>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {item.brand} · {item.article}
        </p>

        <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-[#F2F2F7] px-2.5 py-1.5">
          <Store className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span className="truncate text-xs font-medium">
            {item.offers_count} {item.offers_count === 1 ? "продавец" : "продавцов"}
          </span>
        </div>

        <div className="mt-auto pt-3">
          {item.best_price != null ? (
            <Price amount={item.best_price} size="lg" />
          ) : (
            <p className="text-sm text-muted-foreground">Цена по запросу</p>
          )}
          <Link
            href={`/parts/${item.id}`}
            className="mt-2.5 flex h-10 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground ios-press"
          >
            Все предложения
          </Link>
        </div>
      </div>
    </Card>
  );
}
