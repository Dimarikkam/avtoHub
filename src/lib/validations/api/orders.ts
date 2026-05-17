import { z } from "zod";
import { paginationSchema } from "./common";

export const ordersListSchema = paginationSchema.extend({
  status: z
    .enum(["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"])
    .optional(),
});

export const createOrderItemSchema = z.object({
  part_id: z.string().min(1),
  quantity: z.coerce.number().int().min(1),
  price: z.coerce.number().min(0),
});

export const createOrderSchema = z.object({
  store_id: z.string().min(1),
  items: z.array(createOrderItemSchema).min(1),
  delivery_method: z.enum(["delivery", "pickup"]).default("delivery"),
  payment_method: z.enum(["card", "sbp", "cash"]).default("card"),
  delivery_address: z.string().optional().nullable(),
  promo_code: z.string().optional().nullable(),
  discount_amount: z.coerce.number().min(0).default(0),
  delivery_fee: z.coerce.number().min(0).default(0),
  notes: z.string().max(500).optional().nullable(),
});

export type OrdersListInput = z.infer<typeof ordersListSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
