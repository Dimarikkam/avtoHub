import { z } from "zod";

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const sortBySchema = z.enum([
  "relevance",
  "price_asc",
  "price_desc",
  "rating",
  "distance",
  "created_at",
]);

export type PaginationInput = z.infer<typeof paginationSchema>;
