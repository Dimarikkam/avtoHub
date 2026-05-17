"use client";

import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { cn, formatPrice } from "@/shared/lib/utils";
import type { CatalogService } from "@/lib/services";

interface ServicesMapViewProps {
  services: CatalogService[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}

/** Mock map — заменить на Google Maps при подключении API */
export function ServicesMapView({ services, selectedId, onSelect }: ServicesMapViewProps) {
  const centerLat = 55.7558;
  const centerLng = 37.6173;
  const spanLat = 0.15;
  const spanLng = 0.2;

  const toPosition = (lat: number, lng: number) => ({
    left: `${((lng - centerLng + spanLng / 2) / spanLng) * 100}%`,
    top: `${((centerLat - lat + spanLat / 2) / spanLat) * 100}%`,
  });

  const selected = services.find((s) => s.id === selectedId);

  return (
    <div className="ios-card overflow-hidden">
      <div
        className="relative aspect-[4/3] min-h-[300px] w-full sm:aspect-[16/9]"
        style={{
          background:
            "linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 50%, #a5d6a7 100%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(#81c784 1px, transparent 1px), linear-gradient(90deg, #81c784 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <p className="absolute left-3 top-3 z-10 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-semibold shadow-ios backdrop-blur-sm">
          Москва · {services.length} сервисов на карте
        </p>

        {services.map((svc) => {
          const pos = toPosition(svc.lat, svc.lng);
          const isSelected = selectedId === svc.id;
          return (
            <button
              key={svc.id}
              type="button"
              style={{ left: pos.left, top: pos.top }}
              onClick={() => onSelect?.(svc.id)}
              className={cn(
                "absolute z-10 -translate-x-1/2 -translate-y-full transition-transform ios-press",
                isSelected && "z-20 scale-110"
              )}
            >
              <div
                className={cn(
                  "flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-ios whitespace-nowrap",
                  isSelected
                    ? "bg-primary text-white"
                    : "bg-white text-foreground border border-black/[0.06]"
                )}
              >
                <MapPin className="h-3 w-3" />
                ★ {svc.rating.toFixed(1)}
              </div>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="flex gap-3 border-t border-black/[0.06] bg-white p-3">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F2F2F7]">
            {selected.image_url && (
              <Image
                src={selected.image_url}
                alt={selected.name}
                fill
                className="object-cover"
                sizes="64px"
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{selected.name}</p>
            <p className="text-xs text-muted-foreground">
              {selected.distanceKm.toFixed(1)} км · от {formatPrice(selected.price_from)}
            </p>
            <div className="mt-2 flex gap-2">
              <Button variant="outline" size="sm" className="h-8 flex-1 text-xs" asChild>
                <Link href={`/services/${selected.id}`}>Подробнее</Link>
              </Button>
              <Button size="sm" className="h-8 flex-1 text-xs" asChild>
                <Link href={`/services/${selected.id}/book`}>
                  <Calendar className="h-3.5 w-3.5" />
                  Запись
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
