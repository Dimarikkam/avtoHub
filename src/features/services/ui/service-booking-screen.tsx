"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Car,
  Check,
  Clock,
  MessageSquare,
  Wrench,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { cn, formatPrice } from "@/shared/lib/utils";
import {
  combineDateAndTime,
  getAvailableTimeSlots,
  getBookingDates,
} from "@/lib/booking";
import { bookingSchema, type BookingInput } from "@/lib/validations/booking";
import type { AutoService } from "@/types";
import { useAuthStore } from "@/store/auth-store";
import { useAppointmentsStore } from "@/store/appointments-store";
import { useNotificationsStore } from "@/store/notifications-store";
import { iosSpring } from "@/shared/ui/motion";
import { BookingSuccessScreen } from "./booking-success-screen";
import type { Appointment } from "@/types";

interface ServiceBookingScreenProps {
  service: AutoService;
}

export function ServiceBookingScreen({ service }: ServiceBookingScreenProps) {
  const router = useRouter();
  const offerings: { id: string; name: string; price: number; duration?: string }[] = [];
  const addAppointment = useAppointmentsStore((s) => s.addAppointment);
  const { addNotification, sendPush } = useNotificationsStore();

  const [successAppointment, setSuccessAppointment] = useState<Appointment | null>(null);
  const [pushSent, setPushSent] = useState(false);

  const dates = useMemo(() => getBookingDates(), []);

  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      offering_id: offerings[0]?.id ?? "",
      date: dates[0]?.value ?? "",
      time: "",
      car_id: "default",
      notes: "",
    },
  });

  const selectedDate = watch("date");
  const selectedOfferingId = watch("offering_id");
  const selectedTime = watch("time");
  const selectedCarId = watch("car_id");

  const timeSlots = useMemo(
    () => (selectedDate ? getAvailableTimeSlots(selectedDate) : []),
    [selectedDate]
  );

  useEffect(() => {
    if (timeSlots.length && !timeSlots.includes(selectedTime)) {
      setValue("time", timeSlots[0]);
    } else if (!timeSlots.length) {
      setValue("time", "");
    }
  }, [timeSlots, selectedTime, setValue]);

  const selectedOffering = offerings.find((o) => o.id === selectedOfferingId);

  const onSubmit = async (values: BookingInput) => {
    await new Promise((r) => setTimeout(r, 350));

    const scheduled_at = combineDateAndTime(values.date, values.time);
    const userId = useAuthStore.getState().user?.id ?? "00000000-0000-0000-0000-000000000001";

    const appointment = addAppointment({
      user_id: userId,
      service_id: service.id,
      car_id: values.car_id,
      scheduled_at,
      status: "confirmed",
      notes: values.notes || null,
      offering_id: values.offering_id,
      offering_name: selectedOffering?.name,
      offering_price: selectedOffering?.price,
      service,
      car: undefined,
    });

    const dateLabel = new Date(scheduled_at).toLocaleString("ru-RU", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });

    addNotification({
      title: "Запись подтверждена",
      body: `${service.name} · ${selectedOffering?.name} · ${dateLabel}`,
      type: "appointment",
      href: "/orders",
    });

    const pushed = await sendPush(
      "Запись в автосервис подтверждена",
      `${service.name}, ${dateLabel}`
    );

    setPushSent(pushed);
    setSuccessAppointment(appointment);
  };

  if (successAppointment) {
    return <BookingSuccessScreen appointment={successAppointment} pushSent={pushSent} />;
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
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold truncate">Запись в сервис</h1>
          <p className="text-sm text-muted-foreground truncate">{service.name}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Услуга */}
        <BookingSection icon={Wrench} title="Услуга">
          <Controller
            name="offering_id"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                {offerings.map((offering, i) => (
                  <motion.button
                    key={offering.id}
                    type="button"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => field.onChange(offering.id)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all ios-press",
                      field.value === offering.id
                        ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                        : "border-black/[0.06] bg-white"
                    )}
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[15px]">{offering.name}</p>
                      {offering.duration && (
                        <p className="text-xs text-muted-foreground mt-0.5">{offering.duration}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold text-primary text-sm">
                        {offering.price === 0 ? "Бесплатно" : formatPrice(offering.price)}
                      </span>
                      {field.value === offering.id && (
                        <Check className="h-5 w-5 text-primary" />
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          />
          {errors.offering_id && (
            <p className="text-xs text-destructive mt-1">{errors.offering_id.message}</p>
          )}
        </BookingSection>

        {/* Дата */}
        <BookingSection icon={Calendar} title="Дата">
          <Controller
            name="date"
            control={control}
            render={({ field }) => (
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 -mx-1 px-1">
                {dates.map((d) => (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => field.onChange(d.value)}
                    className={cn(
                      "flex shrink-0 flex-col items-center rounded-xl px-4 py-3 min-w-[72px] transition-all ios-press",
                      field.value === d.value
                        ? "bg-primary text-white shadow-ios"
                        : "bg-white border border-black/[0.06]"
                    )}
                  >
                    <span className="text-[10px] uppercase opacity-80">{d.weekday}</span>
                    <span className="text-sm font-semibold mt-0.5">{d.label}</span>
                  </button>
                ))}
              </div>
            )}
          />
          {errors.date && <p className="text-xs text-destructive mt-1">{errors.date.message}</p>}
        </BookingSection>

        {/* Время */}
        <BookingSection icon={Clock} title="Время">
          <Controller
            name="time"
            control={control}
            render={({ field }) => (
              <>
                {timeSlots.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-2">
                    На сегодня свободных слотов нет. Выберите другую дату.
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                    {timeSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => field.onChange(slot)}
                        className={cn(
                          "rounded-xl py-2.5 text-sm font-medium transition-all ios-press",
                          field.value === slot
                            ? "bg-primary text-white shadow-ios"
                            : "bg-white border border-black/[0.06]"
                        )}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          />
          {errors.time && <p className="text-xs text-destructive mt-1">{errors.time.message}</p>}
        </BookingSection>

        <BookingSection icon={Car} title="Автомобиль">
          <p className="text-sm text-muted-foreground">
            Укажите автомобиль в профиле. Для записи используется значение по умолчанию.
          </p>
          <input type="hidden" {...register("car_id")} value="default" />
        </BookingSection>

        {/* Комментарий */}
        <BookingSection icon={MessageSquare} title="Комментарий">
          <textarea
            className="flex min-h-[96px] w-full rounded-xl border border-black/[0.06] bg-white px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
            placeholder="Опишите проблему или пожелания..."
            {...register("notes")}
          />
        </BookingSection>

        {/* Summary */}
        <AnimatePresence>
          {selectedOffering && selectedDate && selectedTime && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Card className="p-4 bg-primary/5 border-primary/20">
                <p className="text-xs font-medium text-primary mb-2">Итого</p>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{selectedOffering.name}</span>
                  <span className="font-bold">
                    {selectedOffering.price === 0
                      ? "Бесплатно"
                      : formatPrice(selectedOffering.price)}
                  </span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-muted-foreground">Когда</span>
                  <span className="font-medium">
                    {dates.find((d) => d.value === selectedDate)?.label}, {selectedTime}
                  </span>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sticky submit */}
        <motion.div
          initial={{ y: 80 }}
          animate={{ y: 0 }}
          transition={iosSpring}
          className="fixed bottom-0 left-0 right-0 z-50 ios-blur border-t border-black/[0.04] safe-bottom md:relative md:border-0 md:bg-transparent md:mt-4"
        >
          <div className="p-3 max-w-lg mx-auto md:max-w-xl md:px-0">
            <Button type="submit" className="w-full h-12" size="lg" disabled={isSubmitting}>
              <Calendar className="h-5 w-5" />
              {isSubmitting ? "Подтверждаем..." : "Подтвердить запись"}
            </Button>
          </div>
        </motion.div>
      </form>
    </div>
  );
}

function BookingSection({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <Icon className="h-5 w-5 text-primary" />
        <h2 className="text-[17px] font-semibold">{title}</h2>
      </div>
      {children}
    </section>
  );
}
