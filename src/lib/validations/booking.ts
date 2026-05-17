import { z } from "zod";

export const bookingSchema = z.object({
  offering_id: z.string().min(1, "Выберите услугу"),
  date: z.string().min(1, "Выберите дату"),
  time: z.string().min(1, "Выберите время"),
  car_id: z.string().min(1, "Выберите автомобиль"),
  notes: z.string().max(500, "Максимум 500 символов").optional(),
});

export type BookingInput = z.infer<typeof bookingSchema>;
