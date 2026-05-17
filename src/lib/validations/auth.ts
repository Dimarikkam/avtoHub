import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Введите корректный email"),
  password: z.string().min(6, "Минимум 6 символов"),
});

export const registerSchema = z
  .object({
    full_name: z.string().min(2, "Введите имя"),
    email: z.string().email("Введите корректный email"),
    phone: z.string().min(10, "Введите телефон"),
    password: z.string().min(6, "Минимум 6 символов"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"],
  });

export const carSchema = z.object({
  brand: z.string().min(1, "Укажите марку"),
  model: z.string().min(1, "Укажите модель"),
  year: z.coerce.number().min(1980).max(new Date().getFullYear() + 1),
  license_plate: z.string().optional(),
  vin: z.string().optional(),
});

export const appointmentSchema = z.object({
  service_id: z.string().min(1),
  car_id: z.string().optional(),
  scheduled_at: z.string().min(1, "Выберите дату и время"),
  notes: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CarInput = z.infer<typeof carSchema>;
export type AppointmentInput = z.infer<typeof appointmentSchema>;
