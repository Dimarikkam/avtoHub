import { z } from "zod";
import { paginationSchema, sortBySchema } from "./common";

export const partsListSchema = paginationSchema.extend({
  query: z.string().optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  inStock: z
    .string()
    .optional()
    .transform((v) => (v === undefined ? false : v === "true" || v === "1")),
  storeId: z.string().min(1).optional(),
  sortBy: sortBySchema.default("relevance"),
});

export type PartsListInput = z.infer<typeof partsListSchema>;
