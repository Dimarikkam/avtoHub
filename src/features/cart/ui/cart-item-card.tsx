"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Minus, Plus, Store } from "lucide-react";
import { Card } from "@/shared/ui/card";
import { Price } from "@/shared/ui/price";
import { SwipeableRow } from "@/shared/ui/swipeable-row";
import { cn, formatPrice } from "@/shared/lib/utils";
import { triggerHaptic } from "@/shared/lib/haptics";
import { iosSpring } from "@/shared/ui/motion";
import type { CartItem } from "@/types";

interface CartItemCardProps {
  item: CartItem;
  index?: number;
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
}

export function CartItemCard({
  item,
  index = 0,
  onUpdateQuantity,
  onRemove,
}: CartItemCardProps) {
  const lineTotal = item.part.price * item.quantity;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -80 }}
      transition={iosSpring}
      layout
    >
      <SwipeableRow onDelete={onRemove}>
        <Card className="overflow-hidden p-0 bg-white">
          <div className="flex gap-3 p-3">
            <Link
              href={`/parts/${item.part.id}`}
              className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-xl bg-[#F2F2F7]"
            >
              {item.part.image_url ? (
                <Image
                  src={item.part.image_url}
                  alt={item.part.name}
                  fill
                  className="object-cover"
                  sizes="88px"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                  Нет фото
                </div>
              )}
            </Link>

            <div className="flex min-w-0 flex-1 flex-col">
              <Link href={`/parts/${item.part.id}`} className="min-w-0">
                <p className="font-semibold text-[15px] leading-snug line-clamp-2">
                  {item.part.name}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{item.part.brand}</p>
              </Link>

              <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <Store className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{item.store.name}</span>
              </div>

              <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                <div className="flex items-center rounded-xl border border-black/[0.06] bg-[#F2F2F7]">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic("light");
                      onUpdateQuantity(item.quantity - 1);
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-l-xl hover:bg-white transition-colors ios-press touch-manipulation"
                    aria-label="Уменьшить"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic("light");
                      onUpdateQuantity(item.quantity + 1);
                    }}
                    disabled={item.quantity >= item.part.stock}
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-r-xl hover:bg-white transition-colors ios-press touch-manipulation",
                      item.quantity >= item.part.stock && "opacity-40"
                    )}
                    aria-label="Увеличить"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="text-right">
                  <p className="text-xs text-muted-foreground">
                    {formatPrice(item.part.price)} / шт.
                  </p>
                  <Price amount={lineTotal} size="md" />
                </div>
              </div>
            </div>
          </div>
        </Card>
      </SwipeableRow>
    </motion.div>
  );
}
