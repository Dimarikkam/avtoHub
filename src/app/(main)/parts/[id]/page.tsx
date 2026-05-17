"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import { ArrowLeft, Heart, MapPin, Star, Store } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { Card } from "@/shared/ui/card";
import { fetchCatalogProduct } from "@/lib/api-client";
import type { CatalogProduct, ProductOffer } from "@/types/catalog";
import { formatPrice } from "@/shared/lib/utils";
import { useFavoritesStore } from "@/store/favorites-store";

export default function PartDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { id } = use(params);
  const [product, setProduct] = useState<CatalogProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const { isFavorite, toggle } = useFavoritesStore();

  useEffect(() => {
    void fetchCatalogProduct(id).then((p) => {
      setProduct(p);
      setLoading(false);
    });
  }, [id]);

  if (!loading && !product) notFound();
  if (!product) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-muted-foreground">
        Загрузка…
      </div>
    );
  }

  const image = product.images[0];
  const offers = product.offers ?? [];

  return (
    <div className="pb-8">
      <button
        type="button"
        onClick={() => router.back()}
        className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-ios ios-press"
        aria-label="Назад"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>

      <div className="relative mb-4 aspect-square overflow-hidden rounded-2xl bg-[#F2F2F7]">
        {image && (
          <Image src={image} alt={product.title} fill className="object-cover" priority />
        )}
      </div>

      <Badge variant="secondary" className="mb-2">
        {product.brand} · {product.article}
      </Badge>
      <h1 className="mobile-title">{product.title}</h1>

      {product.best_price != null && (
        <p className="mt-2 text-2xl font-bold text-primary">
          от {formatPrice(product.best_price)}
        </p>
      )}

      {product.description && (
        <p className="mt-4 text-[15px] text-muted-foreground">{product.description}</p>
      )}

      <Button
        variant="outline"
        size="icon"
        className="absolute right-4 top-4"
        onClick={() => toggle(product.id, "part")}
      >
        <Heart className={isFavorite(product.id) ? "fill-red-500 text-red-500" : ""} />
      </Button>

      <section className="mt-6">
        <h2 className="mb-3 text-lg font-semibold">
          Предложения продавцов ({offers.length})
        </h2>
        <div className="space-y-3">
          {offers.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Нет активных предложений. Данные обновляются из 1С каждые 5 минут.
            </p>
          ) : (
            offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} />
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function OfferCard({ offer }: { offer: ProductOffer }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-semibold">
            <Store className="h-4 w-4 text-primary" />
            {offer.company_name}
          </p>
          {offer.store_name && (
            <p className="mt-1 text-sm text-muted-foreground">{offer.store_name}</p>
          )}
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {offer.store_city ?? "—"}
            {offer.stock > 0 && ` · ${offer.stock} шт.`}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-lg font-bold text-primary">{formatPrice(offer.price)}</p>
          <Badge variant={offer.stock > 0 ? "success" : "secondary"} className="mt-1">
            {offer.stock > 0 ? "В наличии" : "Нет"}
          </Badge>
        </div>
        </div>
    </Card>
  );
}
