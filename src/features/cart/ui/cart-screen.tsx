"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { useCartStore } from "@/store/cart-store";
import { formatPrice } from "@/shared/lib/utils";
import { iosSpring } from "@/shared/ui/motion";
import { CartItemCard } from "./cart-item-card";
import { OrderSummary } from "./order-summary";

export function CartScreen() {
  const router = useRouter();
  const { items, total, itemCount, updateQuantity, removeItem } = useCartStore();
  const count = itemCount();
  const subtotal = total();

  if (count === 0) {
    return (
      <div className="py-8">
        <EmptyState
          icon={ShoppingBag}
          title="Корзина пуста"
          description="Добавьте запчасти из каталога — они появятся здесь"
        />
        <div className="flex justify-center mt-4">
          <Button asChild>
            <Link href="/catalog">Перейти в каталог</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-28 max-w-lg mx-auto md:max-w-xl">
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-ios ios-press"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold">Корзина</h1>
          <p className="text-sm text-muted-foreground">{count} товаров</p>
        </div>
      </div>

      <AnimatePresence mode="popLayout">
        <div className="space-y-3">
          {items.map((item, i) => (
            <CartItemCard
              key={item.part.id}
              item={item}
              index={i}
              onUpdateQuantity={(q) => updateQuantity(item.part.id, q)}
              onRemove={() => removeItem(item.part.id)}
            />
          ))}
        </div>
      </AnimatePresence>

      <Card className="mt-5 p-4">
        <OrderSummary subtotal={subtotal} total={subtotal} />
      </Card>

      <motion.div
        initial={{ y: 80 }}
        animate={{ y: 0 }}
        transition={iosSpring}
        className="fixed bottom-0 left-0 right-0 z-50 ios-blur border-t border-black/[0.04] safe-bottom md:relative md:mt-6 md:border-0 md:bg-transparent"
      >
        <div className="mx-auto flex max-w-lg items-center gap-3 p-3 md:max-w-xl md:px-0">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">Итого</p>
            <p className="text-lg font-bold text-primary">{formatPrice(subtotal)}</p>
          </div>
          <Button size="lg" className="flex-1 max-w-[200px]" asChild>
            <Link href="/checkout">Оформить заказ</Link>
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
