"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart } from "lucide-react";
import { Card } from "./card";
import { Badge } from "./badge";
import { Button } from "./button";
import { Rating } from "./rating";
import { Price } from "./price";
import { cn } from "@/shared/lib/utils";

export interface ProductCardData {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  stock: number;
  rating: number;
  reviewsCount: number;
  imageUrl?: string | null;
  storeName?: string;
}

export interface ProductCardProps {
  product: ProductCardData;
  href?: string;
  index?: number;
  isFavorite?: boolean;
  onFavoriteToggle?: () => void;
  onAddToCart?: () => void;
  className?: string;
}

export function ProductCard({
  product,
  href,
  index = 0,
  isFavorite,
  onFavoriteToggle,
  onAddToCart,
  className,
}: ProductCardProps) {
  const linkHref = href ?? `/parts/${product.id}`;

  return (
    <div className={className}>
      <Card className="ios-card overflow-hidden ios-press border-0 shadow-none">
        <Link href={linkHref} className="block">
          <div className="relative aspect-[4/3] bg-[#F2F2F7]">
            {product.imageUrl && (
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 50vw, 25vw"
              />
            )}
            {onFavoriteToggle && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onFavoriteToggle();
                }}
                className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-ios backdrop-blur-sm"
              >
                <Heart
                  className={cn(
                    "h-4 w-4",
                    isFavorite ? "fill-red-500 text-red-500" : "text-muted-foreground"
                  )}
                />
              </button>
            )}
            {product.stock > 0 && product.stock <= 5 && (
              <Badge variant="warning" className="absolute left-2.5 top-2.5">
                Осталось {product.stock}
              </Badge>
            )}
          </div>
        </Link>
        <div className="p-3.5">
          <Rating value={product.rating} count={product.reviewsCount} size="sm" />
          <Link href={linkHref}>
            <h3 className="mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug hover:text-primary">
              {product.name}
            </h3>
          </Link>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {product.brand} · {product.category}
          </p>
          <div className="mt-3 flex items-end justify-between gap-2">
            <div>
              <Price amount={product.price} size="md" />
              {product.storeName && (
                <p className="mt-0.5 max-w-[110px] truncate text-[11px] text-muted-foreground">
                  {product.storeName}
                </p>
              )}
            </div>
            {onAddToCart && (
              <Button
                size="icon"
                className="h-10 w-10 shrink-0"
                disabled={product.stock === 0}
                onClick={onAddToCart}
              >
                <ShoppingCart className="h-[18px] w-[18px]" />
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
