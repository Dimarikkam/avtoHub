"use client";

import Link from "next/link";
import { ChevronRight, Package } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Card } from "@/shared/ui/card";
import { formatDate, formatPrice } from "@/shared/lib/utils";
import type { Order, OrderStatus } from "@/types";

const statusLabels: Record<OrderStatus, string> = {
  pending: "Ожидает",
  confirmed: "Подтверждён",
  processing: "В обработке",
  shipped: "В пути",
  delivered: "Доставлен",
  cancelled: "Отменён",
};

const statusVariants: Record<OrderStatus, "default" | "secondary" | "success" | "warning"> = {
  pending: "warning",
  confirmed: "default",
  processing: "default",
  shipped: "secondary",
  delivered: "success",
  cancelled: "secondary",
};

interface OrderCardProps {
  order: Order;
}

export function OrderCard({ order }: OrderCardProps) {
  return (
    <Link href={`/orders/${order.id}`}>
      <Card className="flex items-center gap-4 p-4 transition-shadow hover:shadow-card">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent">
          <Package className="h-6 w-6 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center justify-between gap-2">
            <p className="truncate font-semibold">{order.store?.name ?? "Заказ"}</p>
            <Badge variant={statusVariants[order.status]}>
              {statusLabels[order.status]}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {order.items_count} поз. · {formatDate(order.created_at)}
          </p>
          <p className="mt-1 font-bold text-primary">{formatPrice(order.total)}</p>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
      </Card>
    </Link>
  );
}
