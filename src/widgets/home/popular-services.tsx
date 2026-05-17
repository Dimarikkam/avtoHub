"use client";

import Link from "next/link";
import { ServiceCard } from "@/entities/service/ui/service-card";
import type { AutoService } from "@/types";

interface PopularServicesProps {
  initialServices: AutoService[];
}

export function PopularServices({ initialServices }: PopularServicesProps) {
  if (initialServices.length === 0) return null;

  return (
    <section className="px-4 lg:px-0">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Автосервисы</h2>
        <Link href="/services" prefetch className="text-sm font-medium text-primary">
          Все
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {initialServices.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </section>
  );
}
