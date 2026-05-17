"use client";

import { ServiceCard as UIServiceCard } from "@/shared/ui/service-card";
import type { AutoService } from "@/types";

interface ServiceCardProps {
  service: AutoService;
  index?: number;
}

export function ServiceCard({ service, index = 0 }: ServiceCardProps) {
  return (
    <UIServiceCard
      index={index}
      service={{
        id: service.id,
        name: service.name,
        address: service.address,
        city: service.city,
        rating: service.rating,
        reviewsCount: service.reviews_count,
        priceFrom: service.price_from,
        workingHours: service.working_hours,
        imageUrl: service.image_url,
      }}
    />
  );
}
