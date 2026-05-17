"use client";

import { Calendar, Car, ChevronRight, Wrench } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Card } from "@/shared/ui/card";
import { cn, formatDate, formatPrice } from "@/shared/lib/utils";
import type { Appointment, AppointmentStatus } from "@/types";

const statusLabels: Record<AppointmentStatus, string> = {
  pending: "Ожидает",
  confirmed: "Подтверждена",
  completed: "Завершена",
  cancelled: "Отменена",
};

const statusVariants: Record<
  AppointmentStatus,
  "default" | "secondary" | "success" | "warning"
> = {
  pending: "warning",
  confirmed: "default",
  completed: "success",
  cancelled: "secondary",
};

interface AppointmentCardProps {
  appointment: Appointment;
  className?: string;
}

export function AppointmentCard({ appointment, className }: AppointmentCardProps) {
  const scheduled = new Date(appointment.scheduled_at);

  return (
    <Card className={cn("flex items-center gap-4 p-4", className)}>
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
        <Wrench className="h-6 w-6 text-primary" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center justify-between gap-2">
          <p className="truncate font-semibold">
            {appointment.service?.name ?? "Автосервис"}
          </p>
          <Badge variant={statusVariants[appointment.status]}>
            {statusLabels[appointment.status]}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground truncate">
          {appointment.offering_name ?? "Запись в сервис"}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(scheduled)},{" "}
            {scheduled.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
          </span>
          {appointment.car && (
            <span className="inline-flex items-center gap-1">
              <Car className="h-3.5 w-3.5" />
              {appointment.car.brand} {appointment.car.model}
            </span>
          )}
        </div>
        {appointment.offering_price != null && appointment.offering_price > 0 && (
          <p className="mt-1 font-bold text-primary text-sm">
            {formatPrice(appointment.offering_price)}
          </p>
        )}
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
    </Card>
  );
}
