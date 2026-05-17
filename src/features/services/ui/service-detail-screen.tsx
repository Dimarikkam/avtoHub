"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  Clock,
  Heart,
  MapPin,
  Navigation,
  Phone,
  Share2,
  Star,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { Card } from "@/shared/ui/card";
import { Rating } from "@/shared/ui/rating";
import { cn, formatDate, formatPrice } from "@/shared/lib/utils";
import { calcDistanceKm } from "@/lib/catalog";
import type { AutoService } from "@/types";
import { SERVICE_CATEGORIES } from "@/shared/config/service-categories";
import { useFavoritesStore } from "@/store/favorites-store";
import { iosSpring } from "@/shared/ui/motion";

interface ServiceDetailScreenProps {
  service: AutoService;
}

export function ServiceDetailScreen({ service }: ServiceDetailScreenProps) {
  const router = useRouter();
  const category = SERVICE_CATEGORIES.find((c) => c.id === service.category_id);
  const gallery = service.image_url ? [service.image_url] : [];
  const fullDescription = service.description ?? "";
  const offerings: { id: string; name: string; price: number; duration?: string }[] = [];
  const reviews: {
    id: string;
    author: string;
    rating: number;
    comment: string;
    created_at: string;
  }[] = [];
  const { isFavorite, toggle } = useFavoritesStore();
  const favorited = isFavorite(service.id);

  const [activeSlide, setActiveSlide] = useState(0);
  const galleryRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const headerOpacity = useTransform(scrollY, [0, 120], [0, 1]);

  const distance = calcDistanceKm(service.lat, service.lng);
  const mapsRouteUrl = `https://www.google.com/maps/dir/?api=1&destination=${service.lat},${service.lng}`;
  const phoneHref = `tel:${service.phone.replace(/\s/g, "")}`;

  const handleGalleryScroll = () => {
    if (!galleryRef.current) return;
    const { scrollLeft, offsetWidth } = galleryRef.current;
    setActiveSlide(Math.round(scrollLeft / offsetWidth));
  };

  return (
    <div className="pb-24 md:pb-8">
      {/* Sticky mini header on scroll */}
      <motion.div
        style={{ opacity: headerOpacity }}
        className="fixed top-0 left-0 right-0 z-40 ios-blur border-b border-black/[0.04] safe-top lg:hidden"
      >
        <div className="flex h-12 items-center justify-between px-4">
          <button type="button" onClick={() => router.back()} className="p-1">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="truncate text-sm font-semibold max-w-[200px]">{service.name}</span>
          <button type="button" onClick={() => toggle(service.id, "service")} className="p-1">
            <Heart className={cn("h-5 w-5", favorited && "fill-red-500 text-red-500")} />
          </button>
        </div>
      </motion.div>

      {/* Gallery */}
      <div className="relative">
        <div
          ref={galleryRef}
          onScroll={handleGalleryScroll}
          className="flex snap-x snap-mandatory overflow-x-auto scrollbar-hide aspect-[4/3] bg-[#F2F2F7]"
        >
          {gallery.map((src, i) => (
            <div key={i} className="relative w-full shrink-0 snap-center">
              <Image src={src} alt="" fill className="object-cover" sizes="100vw" priority={i === 0} />
            </div>
          ))}
        </div>

        {/* Floating controls */}
        <div className="absolute left-0 right-0 top-0 flex items-center justify-between p-4 safe-top">
          <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            type="button"
            onClick={() => router.back()}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md ios-press"
          >
            <ArrowLeft className="h-5 w-5" />
          </motion.button>
          <div className="flex gap-2">
            <motion.button
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md ios-press"
            >
              <Share2 className="h-4 w-4" />
            </motion.button>
            <motion.button
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 }}
              type="button"
              onClick={() => toggle(service.id, "service")}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md ios-press"
            >
              <Heart className={cn("h-5 w-5", favorited && "fill-red-500 text-red-500")} />
            </motion.button>
          </div>
        </div>

        {/* Dots */}
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
          {gallery.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Фото ${i + 1}`}
              onClick={() =>
                galleryRef.current?.scrollTo({ left: i * galleryRef.current.offsetWidth, behavior: "smooth" })
              }
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === activeSlide ? "w-5 bg-white" : "w-1.5 bg-white/50"
              )}
            />
          ))}
        </div>

        <Badge className="absolute bottom-3 right-3 bg-white/90 text-foreground backdrop-blur-sm">
          {category?.name ?? "Сервис"}
        </Badge>
      </div>

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={iosSpring}
        className="relative -mt-5 rounded-t-[24px] bg-[#F2F2F7] px-4 pt-6 space-y-5"
      >
        {/* Title block */}
        <section>
          <h1 className="text-2xl font-bold leading-tight">{service.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Rating value={service.rating} count={service.reviews_count} size="md" />
            <span className="text-sm text-muted-foreground">
              · {distance.toFixed(1)} км
            </span>
            <span className="text-sm font-semibold text-primary">
              от {formatPrice(service.price_from)}
            </span>
          </div>
        </section>

        {/* Quick info */}
        <Card className="divide-y divide-[#F2F2F7] overflow-hidden p-0">
          <InfoRow icon={MapPin} label={service.address + ", " + service.city} />
          <InfoRow icon={Clock} label={service.working_hours} />
          <InfoRow icon={Phone} label={service.phone} href={phoneHref} />
        </Card>

        {/* Action row */}
        <div className="grid grid-cols-4 gap-2">
          <ActionChip icon={Phone} label="Звонок" href={phoneHref} />
          <ActionChip icon={Navigation} label="Маршрут" href={mapsRouteUrl} external />
          <ActionChip
            icon={Heart}
            label={favorited ? "В избранном" : "Избранное"}
            onClick={() => toggle(service.id, "service")}
            active={favorited}
          />
          <ActionChip icon={Calendar} label="Запись" href={`/services/${service.id}/book`} />
        </div>

        {/* Description */}
        <Section title="О сервисе">
          <p className="text-[15px] leading-relaxed text-muted-foreground">{fullDescription}</p>
        </Section>

        {/* Services & prices */}
        <Section title="Услуги и цены">
          <div className="space-y-2">
            {offerings.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="flex items-center justify-between gap-3 p-4 ios-press">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-[15px]">{item.name}</p>
                    {item.duration && (
                      <p className="text-xs text-muted-foreground mt-0.5">{item.duration}</p>
                    )}
                  </div>
                  <p className="shrink-0 font-bold text-primary">
                    {item.price === 0 ? "Бесплатно" : formatPrice(item.price)}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* Reviews */}
        <Section
          title="Отзывы"
          action={
            <span className="text-sm text-muted-foreground">{reviews.length} отзывов</span>
          }
        >
          <motion.div className="space-y-3">
            {reviews.map((review, i) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <Card className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-sm">{review.author}</p>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, si) => (
                        <Star
                          key={si}
                          className={cn(
                            "h-3.5 w-3.5",
                            si < review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "fill-[#E5E5EA] text-[#E5E5EA]"
                          )}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {review.comment}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {formatDate(review.created_at)}
                  </p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </Section>

        {/* Map */}
        <Section title="На карте">
          <Card className="overflow-hidden p-0">
            <div
              className="relative aspect-[16/10] bg-[#E8F4E8]"
              style={{
                backgroundImage:
                  "linear-gradient(#c8e6c9 1px, transparent 1px), linear-gradient(90deg, #c8e6c9 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex flex-col items-center gap-1 rounded-2xl bg-primary px-4 py-2 text-white shadow-ios-lg">
                  <MapPin className="h-6 w-6" />
                  <span className="text-xs font-semibold">{service.name}</span>
                </div>
              </div>
            </div>
            <div className="p-4">
              <p className="text-sm font-medium">{service.address}</p>
              <p className="text-xs text-muted-foreground mt-1">{distance.toFixed(1)} км от вас</p>
              <Button variant="outline" className="mt-3 w-full" asChild>
                <a href={mapsRouteUrl} target="_blank" rel="noopener noreferrer">
                  <Navigation className="h-4 w-4" />
                  Построить маршрут
                </a>
              </Button>
            </div>
          </Card>
        </Section>
      </motion.div>

      {/* Sticky bottom CTA */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ ...iosSpring, delay: 0.2 }}
        className="fixed bottom-0 left-0 right-0 z-50 ios-blur border-t border-black/[0.04] safe-bottom lg:hidden"
      >
        <div className="mx-auto flex max-w-lg gap-2 p-3">
          <Button variant="outline" size="lg" className="shrink-0 h-12 w-12 p-0" asChild>
            <a href={phoneHref}>
              <Phone className="h-5 w-5" />
            </a>
          </Button>
          <Button size="lg" className="flex-1 h-12" asChild>
            <Link href={`/services/${service.id}/book`}>
              <Calendar className="h-5 w-5" />
              Записаться
            </Link>
          </Button>
        </div>
      </motion.div>

      <div className="hidden md:flex gap-3 px-4 pt-2 max-w-2xl">
        <Button variant="outline" size="lg" className="flex-1" asChild>
          <a href={phoneHref}>
            <Phone className="h-5 w-5" />
            Позвонить
          </a>
        </Button>
        <Button size="lg" className="flex-1" asChild>
          <Link href={`/services/${service.id}/book`}>
            <Calendar className="h-5 w-5" />
            Записаться
          </Link>
        </Button>
      </div>
    </div>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[17px] font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function InfoRow({
  icon: Icon,
  label,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href?: string;
}) {
  const content = (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <Icon className="h-5 w-5 shrink-0 text-primary" />
      <span className="text-sm">{label}</span>
      {href && <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground" />}
    </div>
  );

  if (href) {
    return (
      <a href={href} className="block hover:bg-[#F2F2F7] transition-colors">
        {content}
      </a>
    );
  }
  return content;
}

function ActionChip({
  icon: Icon,
  label,
  href,
  onClick,
  external,
  active,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href?: string;
  onClick?: () => void;
  external?: boolean;
  active?: boolean;
}) {
  const inner = (
    <div
      className={cn(
        "flex flex-col items-center gap-1.5 rounded-xl bg-white p-3 shadow-ios border border-black/[0.04] ios-press",
        active && "ring-2 ring-primary/30"
      )}
    >
      <Icon className={cn("h-5 w-5", active ? "text-red-500" : "text-primary")} />
      <span className="text-[10px] font-medium text-center leading-tight">{label}</span>
    </div>
  );

  if (href) {
    return (
      <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className="w-full text-left">
      {inner}
    </button>
  );
}
