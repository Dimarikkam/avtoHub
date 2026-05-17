import { z } from "zod";

export const profileEditSchema = z.object({
  full_name: z.string().min(2, "Введите имя"),
  email: z.string().email("Некорректный email"),
  phone: z.string().min(10, "Введите телефон"),
});

export type ProfileEditInput = z.infer<typeof profileEditSchema>;
