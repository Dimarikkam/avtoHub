"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, Check, Home, ListOrdered } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { formatDate, formatPrice } from "@/shared/lib/utils";
import { iosSpring } from "@/shared/ui/motion";
import type { Appointment } from "@/types";

interface BookingSuccessScreenProps {
  appointment: Appointment;
  pushSent: boolean;
}

export function BookingSuccessScreen({ appointment, pushSent }: BookingSuccessScreenProps) {
  const scheduled = new Date(appointment.scheduled_at);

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
        Запись подтверждена
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28 }}
        className="mt-2 max-w-sm text-muted-foreground text-[15px]"
      >
        {pushSent
          ? "Мы отправили push-уведомление с деталями записи"
          : "Запись сохранена в истории заказов"}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="mt-6 w-full max-w-md"
      >
        <Card className="p-4 text-left space-y-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold">{appointment.service?.name}</p>
              <p className="text-sm text-muted-foreground">{appointment.offering_name}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-muted-foreground text-xs">Дата</p>
              <p className="font-medium">{formatDate(scheduled)}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Время</p>
              <p className="font-medium">
                {scheduled.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
            {appointment.offering_price != null && (
              <div className="col-span-2">
                <p className="text-muted-foreground text-xs">Стоимость</p>
                <p className="font-bold text-primary">
                  {appointment.offering_price === 0
                    ? "Бесплатно"
                    : formatPrice(appointment.offering_price)}
                </p>
              </div>
            )}
          </div>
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
            Перейти к заказам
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
