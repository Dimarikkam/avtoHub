"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Banknote,
  CreditCard,
  MapPin,
  Package,
  Smartphone,
  Store,
  Tag,
  Truck,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { cn, formatPrice } from "@/shared/lib/utils";
import {
  DELIVERY_LABELS,
  PAYMENT_LABELS,
  PROMO_CODES,
} from "@/lib/checkout";
import { useCartStore } from "@/store/cart-store";
import { useCheckoutStore } from "@/store/checkout-store";
import { useOrdersStore } from "@/store/orders-store";
import { useNotificationsStore } from "@/store/notifications-store";
import { useAuthStore } from "@/store/auth-store";
import { iosSpring } from "@/shared/ui/motion";
import { OrderSummary } from "@/features/cart/ui/order-summary";
import { CheckoutSuccessScreen } from "./checkout-success-screen";
import type { Order } from "@/types";

export function CheckoutScreen() {
  const router = useRouter();
  const { items, total, itemCount, clearCart } = useCartStore();
  const {
    promoCode,
    promoError,
    deliveryMethod,
    paymentMethod,
    applyPromo,
    clearPromo,
    setDeliveryMethod,
    setPaymentMethod,
    getDiscount,
    getDeliveryFee,
    getTotal,
    reset: resetCheckout,
  } = useCheckoutStore();
  const addOrder = useOrdersStore((s) => s.addOrder);
  const { addNotification, sendPush } = useNotificationsStore();

  const [promoInput, setPromoInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);
  const [pushSent, setPushSent] = useState(false);

  const count = itemCount();
  const subtotal = total();
  const discount = getDiscount(subtotal);
  const deliveryFee = getDeliveryFee();
  const grandTotal = getTotal(subtotal);

  const pickupStore = items[0]?.store;

  if (count === 0 && !successOrder) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-medium mb-4">Корзина пуста</p>
        <Button asChild>
          <Link href="/catalog">Перейти в каталог</Link>
        </Button>
      </div>
    );
  }

  if (successOrder) {
    return <CheckoutSuccessScreen order={successOrder} pushSent={pushSent} />;
  }

  const handleApplyPromo = () => {
    applyPromo(promoInput, subtotal);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 400));

    const store = items[0]?.store;
    const order = addOrder({
      user_id: useAuthStore.getState().user?.id ?? "00000000-0000-0000-0000-000000000001",
      store_id: store?.id ?? "store-1",
      status: "confirmed",
      total: grandTotal,
      items_count: count,
      store,
    });

    addNotification({
      title: "Заказ оформлен",
      body: `${store?.name ?? "Заказ"} на ${formatPrice(grandTotal)} — ожидайте подтверждение`,
      type: "order",
      href: "/orders",
    });

    const pushed = await sendPush(
      "Заказ оформлен",
      `${formatPrice(grandTotal)} · ${DELIVERY_LABELS[deliveryMethod]}`
    );

    clearCart();
    resetCheckout();
    setPushSent(pushed);
    setSuccessOrder(order);
    setIsSubmitting(false);
  };

  return (
    <div className="pb-32 max-w-lg mx-auto md:max-w-xl">
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-ios ios-press"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold">Оформление</h1>
          <p className="text-sm text-muted-foreground">{count} товаров</p>
        </div>
      </div>

      <Card className="mb-5 p-4">
        <p className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Package className="h-4 w-4 text-primary" />
          Состав заказа
        </p>
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.part.id} className="flex justify-between gap-2 text-sm">
              <span className="truncate flex-1">
                {item.part.name} × {item.quantity}
              </span>
              <span className="font-medium shrink-0">
                {formatPrice(item.part.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <section className="mb-5">
        <p className="text-[17px] font-semibold mb-3 flex items-center gap-2">
          <Tag className="h-5 w-5 text-primary" />
          Промокод
        </p>
        <Card className="p-4 space-y-3">
          <div className="flex gap-2">
            <Input
              placeholder="AUTO10, WELCOME..."
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
              className="flex-1 uppercase"
            />
            {promoCode ? (
              <Button type="button" variant="outline" onClick={clearPromo}>
                Сбросить
              </Button>
            ) : (
              <Button type="button" variant="secondary" onClick={handleApplyPromo}>
                Применить
              </Button>
            )}
          </div>
          {promoError && <p className="text-xs text-destructive">{promoError}</p>}
          {promoCode && (
            <p className="text-xs text-green-600 font-medium">
              ✓ {PROMO_CODES[promoCode]?.label}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Попробуйте: AUTO10, WELCOME, PARTS15
          </p>
        </Card>
      </section>

      <section className="mb-5">
        <p className="text-[17px] font-semibold mb-3">Способ получения</p>
        <div className="grid grid-cols-2 gap-2">
          <OptionCard
            selected={deliveryMethod === "delivery"}
            onClick={() => setDeliveryMethod("delivery")}
            icon={Truck}
            title="Доставка"
            subtitle={`от ${formatPrice(299)}`}
          />
          <OptionCard
            selected={deliveryMethod === "pickup"}
            onClick={() => setDeliveryMethod("pickup")}
            icon={Store}
            title="Самовывоз"
            subtitle="Бесплатно"
          />
        </div>
        <Card className="mt-3 p-4">
          {deliveryMethod === "delivery" ? (
            <>
              <p className="text-sm font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                Адрес доставки
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                г. Москва, ул. Примерная, д. 1, кв. 42
              </p>
              <p className="text-xs text-muted-foreground mt-2">Доставка 1–2 дня</p>
            </>
          ) : (
            <>
              <p className="text-sm font-medium flex items-center gap-2">
                <Store className="h-4 w-4 text-primary" />
                Пункт выдачи
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {pickupStore?.name} · {pickupStore?.address}
              </p>
              <p className="text-xs text-muted-foreground mt-2">Готовность через 2–4 часа</p>
            </>
          )}
        </Card>
      </section>

      <section className="mb-5">
        <p className="text-[17px] font-semibold mb-3">Оплата</p>
        <div className="space-y-2">
          <PaymentOption
            selected={paymentMethod === "card"}
            onClick={() => setPaymentMethod("card")}
            icon={CreditCard}
            label={PAYMENT_LABELS.card}
          />
          <PaymentOption
            selected={paymentMethod === "sbp"}
            onClick={() => setPaymentMethod("sbp")}
            icon={Smartphone}
            label={PAYMENT_LABELS.sbp}
          />
          <PaymentOption
            selected={paymentMethod === "cash"}
            onClick={() => setPaymentMethod("cash")}
            icon={Banknote}
            label={PAYMENT_LABELS.cash}
          />
        </div>
      </section>

      <Card className="p-4 mb-4">
        <OrderSummary
          subtotal={subtotal}
          discount={discount}
          deliveryFee={deliveryFee}
          total={grandTotal}
          promoCode={promoCode}
        />
      </Card>

      <motion.div
        initial={{ y: 80 }}
        animate={{ y: 0 }}
        transition={iosSpring}
        className="fixed bottom-0 left-0 right-0 z-50 ios-blur border-t border-black/[0.04] safe-bottom"
      >
        <div className="mx-auto max-w-lg p-3 md:max-w-xl">
          <Button
            className="w-full h-12"
            size="lg"
            disabled={isSubmitting}
            onClick={handleSubmit}
          >
            {isSubmitting
              ? "Оплата..."
              : `Оплатить ${formatPrice(grandTotal)}`}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

function OptionCard({
  selected,
  onClick,
  icon: Icon,
  title,
  subtitle,
}: {
  selected: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex flex-col items-start rounded-xl border p-4 text-left ios-press transition-all",
        selected
          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
          : "border-black/[0.06] bg-white"
      )}
    >
      <Icon className={cn("h-6 w-6 mb-2", selected ? "text-primary" : "text-muted-foreground")} />
      <span className="font-semibold text-sm">{title}</span>
      <span className="text-xs text-muted-foreground mt-0.5">{subtitle}</span>
    </button>
  );
}

function PaymentOption({
  selected,
  onClick,
  icon: Icon,
  label,
}: {
  selected: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border p-4 ios-press transition-all",
        selected
          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
          : "border-black/[0.06] bg-white"
      )}
    >
      <Icon className={cn("h-5 w-5", selected ? "text-primary" : "text-muted-foreground")} />
      <span className="font-medium text-sm">{label}</span>
    </button>
  );
}
