import { z } from "zod";
import { paginationSchema, sortBySchema } from "./common";

export const servicesListSchema = paginationSchema.extend({
  query: z.string().optional(),
  categoryId: z.string().min(1).optional(),
  categorySlug: z.string().optional(),
  city: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sortBy: sortBySchema.default("rating"),
});

export type ServicesListInput = z.infer<typeof servicesListSchema>;
