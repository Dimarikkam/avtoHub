"use client";

import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, MapPin } from "lucide-react";
import { Card } from "./card";
import { Badge } from "./badge";
import { Button } from "./button";
import { Rating } from "./rating";
import { formatPrice } from "@/shared/lib/utils";
export interface ServiceCardData {
  id: string;
  name: string;
  address: string;
  city?: string;
  rating: number;
  reviewsCount: number;
  priceFrom: number;
  workingHours: string;
  imageUrl?: string | null;
}

export interface ServiceCardProps {
  service: ServiceCardData;
  href?: string;
  bookHref?: string;
  index?: number;
  onBook?: () => void;
  className?: string;
}

export function ServiceCard({
  service,
  href,
  bookHref,
  index = 0,
  onBook,
  className,
}: ServiceCardProps) {
  const detailHref = href ?? `/services/${service.id}`;
  const bookingHref = bookHref ?? `/services/${service.id}/book`;

  return (
    <div className={className}>
      <Card className="overflow-hidden">
        <Link href={detailHref} className="block">
          <div className="relative aspect-[16/9] bg-[#F2F2F7]">
            {service.imageUrl && (
              <Image
                src={service.imageUrl}
                alt={service.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            )}
            <Badge className="absolute left-3 top-3">
              от {formatPrice(service.priceFrom)}
            </Badge>
          </div>
        </Link>
        <div className="p-4">
          <Rating value={service.rating} count={service.reviewsCount} size="sm" />
          <Link href={detailHref}>
            <h3 className="mt-1.5 text-[17px] font-semibold hover:text-primary">{service.name}</h3>
          </Link>
          <div className="mt-2 space-y-1.5 text-[13px] text-muted-foreground">
            <p className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="truncate">
                {service.address}
                {service.city ? `, ${service.city}` : ""}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 shrink-0 text-primary" />
              {service.workingHours}
            </p>
          </div>
          {onBook ? (
            <Button className="mt-4 w-full" onClick={onBook}>
              <Calendar className="h-[18px] w-[18px]" />
              Записаться
            </Button>
          ) : (
            <Button className="mt-4 w-full" asChild>
              <Link href={bookingHref}>
                <Calendar className="h-[18px] w-[18px]" />
                Записаться
              </Link>
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
