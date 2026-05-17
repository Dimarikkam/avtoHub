"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingCart, Wrench } from "lucide-react";
import { OrderCard } from "@/entities/order/ui/order-card";
import { AppointmentCard } from "@/entities/appointment/ui/appointment-card";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { MobileScreen } from "@/shared/ui/mobile-screen";
import { useCartStore } from "@/store/cart-store";
import { useAppointmentsStore } from "@/store/appointments-store";
import { useRefreshing } from "@/hooks/use-refreshing";
import { formatPrice } from "@/shared/lib/utils";
import type { Order } from "@/types";

export default function OrdersPage() {
  const { total, itemCount } = useCartStore();
  const appointments = useAppointmentsStore((s) => s.appointments);
  const [orders, setOrders] = useState<Order[]>([]);
  const { refresh } = useRefreshing();
  const count = itemCount();

  useEffect(() => {
    void fetch("/api/orders", { headers: { "x-demo-user": "1" } })
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setOrders(json.data);
      })
      .catch(() => setOrders([]));
  }, []);

  return (
    <MobileScreen title="Заказы" subtitle="Запчасти и записи" onRefresh={refresh}>
      {count > 0 && (
        <Card className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                <ShoppingCart className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold">Корзина · {count} товаров</p>
                <p className="text-sm text-primary">{formatPrice(total())}</p>
              </div>
            </div>
            <Button asChild size="sm">
              <Link href="/checkout">Оформить</Link>
            </Button>
          </div>
        </Card>
      )}

      <section className="space-y-3">
        <h2 className="font-semibold">Заказы запчастей</h2>
        {orders.length === 0 ? (
          <p className="text-sm text-muted-foreground">Заказов пока нет</p>
        ) : (
          orders.map((order) => <OrderCard key={order.id} order={order} />)
        )}
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="flex items-center gap-2 font-semibold">
          <Wrench className="h-4 w-4" />
          Записи в сервис
        </h2>
        {appointments.length === 0 ? (
          <p className="text-sm text-muted-foreground">Записей пока нет</p>
        ) : (
          appointments.map((a) => <AppointmentCard key={a.id} appointment={a} />)
        )}
      </section>
    </MobileScreen>
  );
}
