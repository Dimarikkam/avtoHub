import { z } from "zod";
import { paginationSchema } from "./common";

export const storesListSchema = paginationSchema.extend({
  query: z.string().optional(),
  city: z.string().optional(),
  deliveryAvailable: z
    .string()
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true" || v === "1")),
});

export type StoresListInput = z.infer<typeof storesListSchema>;
