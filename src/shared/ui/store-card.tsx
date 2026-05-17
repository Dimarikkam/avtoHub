"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight, MapPin, Truck } from "lucide-react";
import { Card } from "./card";
import { Rating } from "./rating";
import { Badge } from "./badge";
export interface StoreCardData {
  id: string;
  name: string;
  address: string;
  city: string;
  rating: number;
  reviewsCount: number;
  imageUrl?: string | null;
  deliveryAvailable?: boolean;
}

export interface StoreCardProps {
  store: StoreCardData;
  href?: string;
  index?: number;
  className?: string;
}

export function StoreCard({ store, href, index = 0, className }: StoreCardProps) {
  const linkHref = href ?? `/stores/${store.id}`;

  return (
    <div className={className}>
      <Link href={linkHref}>
        <Card className="flex items-center gap-3 p-3 ios-press">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F2F2F7]">
            {store.imageUrl ? (
              <Image src={store.imageUrl} alt={store.name} fill className="object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xl font-bold text-primary">
                {store.name[0]}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="truncate text-[15px] font-semibold">{store.name}</h3>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
            </div>
            <Rating value={store.rating} count={store.reviewsCount} size="sm" className="mt-0.5" />
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">
                {store.address}, {store.city}
              </span>
            </p>
            {store.deliveryAvailable && (
              <Badge variant="blue" className="mt-2 gap-1">
                <Truck className="h-3 w-3" />
                Доставка
              </Badge>
            )}
          </div>
        </Card>
      </Link>
    </div>
  );
}
