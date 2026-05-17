import { z } from "zod";
import { paginationSchema } from "./common";

export const searchSchema = paginationSchema.extend({
  q: z.string().min(1).max(200),
  type: z.enum(["all", "parts", "services", "stores"]).default("all"),
  city: z.string().optional(),
});

export type SearchInput = z.infer<typeof searchSchema>;
