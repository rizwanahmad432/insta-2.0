import { z } from 'zod';

export const SearchQuerySchema = z.object({
  q: z.string().min(1).max(100),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
});

export const SearchAllQuerySchema = z.object({
  q: z.string().min(1).max(100),
  limit: z.coerce.number().min(1).max(50).default(5),
});

export type SearchQueryDto = z.infer<typeof SearchQuerySchema>;
export type SearchAllQueryDto = z.infer<typeof SearchAllQuerySchema>;
