"use client";

import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, MapPin, Navigation, Star } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Rating } from "@/shared/ui/rating";
import { cn, formatPrice } from "@/shared/lib/utils";
import type { CatalogService } from "@/lib/services";

interface ServiceListCardProps {
  service: CatalogService;
  compact?: boolean;
}

export function ServiceListCard({ service, compact }: ServiceListCardProps) {
  return (
    <article
      className={cn(
        "ios-card overflow-hidden",
        compact && "flex"
      )}
    >
      <Link
        href={`/services/${service.id}`}
        className={cn(
          "relative block bg-[#F2F2F7]",
          compact ? "w-32 shrink-0 sm:w-36" : "aspect-[16/10]"
        )}
      >
        {service.image_url ? (
          <Image
            src={service.image_url}
            alt={service.name}
            fill
            className="object-cover"
            sizes={compact ? "144px" : "(max-width:768px) 100vw, 50vw"}
          />
        ) : (
          <div className="flex h-full min-h-[120px] items-center justify-center text-3xl font-bold text-primary">
            {service.name[0]}
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent p-3 pt-8">
          <Badge variant="secondary" className="bg-white/95 text-[10px] font-semibold text-foreground">
            {service.category.name}
          </Badge>
        </div>
        <span className="absolute right-2 top-2 flex items-center gap-0.5 rounded-lg bg-white/95 px-2 py-1 text-xs font-bold shadow-ios">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
          {service.rating.toFixed(1)}
        </span>
      </Link>

      <div className={cn("flex min-w-0 flex-1 flex-col", compact ? "p-3" : "p-4")}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <Link href={`/services/${service.id}`}>
              <h3 className="truncate text-[17px] font-semibold leading-tight hover:text-primary">
                {service.name}
              </h3>
            </Link>
            <Rating
              value={service.rating}
              count={service.reviews_count}
              size="sm"
              className="mt-1"
            />
          </div>
          <div className="shrink-0 rounded-xl bg-primary/10 px-2.5 py-1.5 text-right">
            <p className="text-[10px] font-medium text-muted-foreground">от</p>
            <p className="text-[15px] font-bold text-primary leading-none">
              {formatPrice(service.price_from)}
            </p>
          </div>
        </div>

        {!compact && service.description && (
          <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
            {service.description}
          </p>
        )}

        <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
          <span className="flex min-w-0 items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span className="truncate">{service.address}</span>
          </span>
          <span className="flex items-center gap-1 font-medium text-foreground">
            <Navigation className="h-3.5 w-3.5 text-primary" />
            {service.distanceKm.toFixed(1)} км
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {service.working_hours}
          </span>
        </div>

        <div className="mt-3 flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" asChild>
            <Link href={`/services/${service.id}`}>Подробнее</Link>
          </Button>
          <Button size="sm" className="flex-1" asChild>
            <Link href={`/services/${service.id}/book`}>
              <Calendar className="h-4 w-4" />
              Запись
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
