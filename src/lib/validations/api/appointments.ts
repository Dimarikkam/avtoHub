import { z } from "zod";
import { paginationSchema } from "./common";

export const appointmentsListSchema = paginationSchema.extend({
  status: z.enum(["pending", "confirmed", "completed", "cancelled"]).optional(),
});

export const createAppointmentSchema = z.object({
  service_id: z.string().min(1),
  car_id: z.string().min(1).optional().nullable(),
  offering_id: z.string().min(1).optional().nullable(),
  offering_name: z.string().optional(),
  offering_price: z.coerce.number().min(0).optional(),
  scheduled_at: z.string().datetime(),
  notes: z.string().max(500).optional().nullable(),
});

export type AppointmentsListInput = z.infer<typeof appointmentsListSchema>;
export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
