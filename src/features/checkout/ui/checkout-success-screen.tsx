"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Home, ListOrdered } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { formatPrice } from "@/shared/lib/utils";
import { iosSpring } from "@/shared/ui/motion";
import type { Order } from "@/types";

interface CheckoutSuccessScreenProps {
  order: Order;
  pushSent: boolean;
}

export function CheckoutSuccessScreen({ order, pushSent }: CheckoutSuccessScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-8 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ ...iosSpring, delay: 0.1 }}
        className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-500 shadow-ios-lg"
      >
        <Check className="h-10 w-10 text-white stroke-[3]" />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-2xl font-bold"
      >
        Заказ оформлен
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28 }}
        className="mt-2 max-w-sm text-muted-foreground text-[15px]"
      >
        {pushSent
          ? "Push-уведомление отправлено. Заказ добавлен в историю"
          : "Заказ добавлен в историю заказов"}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="mt-6 w-full max-w-md"
      >
        <Card className="p-4 text-left">
          <p className="font-semibold">{order.store?.name ?? "Заказ"}</p>
          <p className="text-sm text-muted-foreground mt-1">
            {order.items_count} поз. · №{order.id.slice(-6)}
          </p>
          <p className="mt-2 text-lg font-bold text-primary">{formatPrice(order.total)}</p>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="mt-6 flex w-full max-w-md flex-col gap-2"
      >
        <Button size="lg" className="w-full" asChild>
          <Link href="/orders">
            <ListOrdered className="h-5 w-5" />
            Мои заказы
          </Link>
        </Button>
        <Button variant="outline" size="lg" className="w-full" asChild>
          <Link href="/">
            <Home className="h-5 w-5" />
            На главную
          </Link>
        </Button>
      </motion.div>
    </motion.div>
  );
}
