"use client";

import { cn, formatPrice } from "@/shared/lib/utils";

interface OrderSummaryProps {
  subtotal: number;
  discount?: number;
  deliveryFee?: number;
  total: number;
  promoCode?: string | null;
  className?: string;
}

export function OrderSummary({
  subtotal,
  discount = 0,
  deliveryFee = 0,
  total,
  promoCode,
  className,
}: OrderSummaryProps) {
  return (
    <div className={cn("space-y-2 text-sm", className)}>
      <div className="flex justify-between">
        <span className="text-muted-foreground">Товары</span>
        <span className="font-medium">{formatPrice(subtotal)}</span>
      </div>
      {discount > 0 && (
        <div className="flex justify-between text-green-600">
          <span>Скидка{promoCode ? ` (${promoCode})` : ""}</span>
          <span className="font-medium">−{formatPrice(discount)}</span>
        </div>
      )}
      {deliveryFee > 0 && (
        <div className="flex justify-between">
          <span className="text-muted-foreground">Доставка</span>
          <span className="font-medium">{formatPrice(deliveryFee)}</span>
        </div>
      )}
      {deliveryFee === 0 && discount === 0 && subtotal > 0 && (
        <div className="flex justify-between">
          <span className="text-muted-foreground">Доставка</span>
          <span className="font-medium text-green-600">Бесплатно</span>
        </div>
      )}
      <div className="flex justify-between border-t border-black/[0.06] pt-2 text-base font-bold">
        <span>Итого</span>
        <span className="text-primary">{formatPrice(total)}</span>
      </div>
    </div>
  );
}
