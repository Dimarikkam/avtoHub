"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/shared/lib/utils";

const BANNERS = [
  {
    id: "1",
    title: "Скидка 15% на тормоза",
    subtitle: "Brembo, ATE, TRW — до 31 мая",
    cta: "Смотреть",
    href: "/catalog",
    gradient: "from-blue-600 to-blue-500",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&q=75",
  },
  {
    id: "2",
    title: "ТО со скидкой 20%",
    subtitle: "Запись онлайн в 500+ сервисов",
    cta: "Записаться",
    href: "/services",
    gradient: "from-violet-600 to-indigo-500",
    image: "https://images.unsplash.com/photo-1487754180451-c456f581a9b0?w=400&q=75",
  },
  {
    id: "3",
    title: "Бесплатная доставка",
    subtitle: "При заказе от 5 000 ₽",
    cta: "В каталог",
    href: "/catalog",
    gradient: "from-emerald-600 to-teal-500",
  },
] as const;

export function PromoBanners() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, offsetWidth } = scrollRef.current;
    const index = Math.round(scrollLeft / (offsetWidth * 0.85));
    setActiveIndex(Math.min(index, BANNERS.length - 1));
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between px-4">
        <h2 className="text-[17px] font-semibold">Акции</h2>
        <Link href="/catalog" prefetch className="flex items-center gap-0.5 text-sm font-medium text-primary">
          Все <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex gap-3 overflow-x-auto scrollbar-hide snap-x snap-mandatory px-4 pb-1"
      >
        {BANNERS.map((banner) => (
          <Link
            key={banner.id}
            href={banner.href}
            prefetch
            className="relative w-[85%] shrink-0 snap-center sm:w-[320px]"
          >
            <div
              className={cn(
                "relative flex h-[140px] overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-ios-lg",
                banner.gradient
              )}
            >
              <div className="relative z-10 flex max-w-[60%] flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold leading-tight">{banner.title}</h3>
                  <p className="mt-1 text-sm text-white/80">{banner.subtitle}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-semibold">
                  {banner.cta}
                  <ChevronRight className="h-4 w-4" />
                </span>
              </div>
              {"image" in banner && banner.image ? (
                <div className="absolute right-0 top-0 h-full w-1/2 opacity-30">
                  <Image
                    src={banner.image}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="200px"
                    loading="lazy"
                  />
                </div>
              ) : null}
            </div>
          </Link>
        ))}
      </div>

      <div className="flex justify-center gap-1.5">
        {BANNERS.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Слайд ${i + 1}`}
            onClick={() => {
              scrollRef.current?.scrollTo({
                left: i * (scrollRef.current.offsetWidth * 0.85),
                behavior: "smooth",
              });
            }}
            className={cn(
              "h-1.5 rounded-full transition-all",
              i === activeIndex ? "w-5 bg-primary" : "w-1.5 bg-[#C7C7CC]"
            )}
          />
        ))}
      </div>
    </section>
  );
}
