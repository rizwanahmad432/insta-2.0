import { z } from 'zod';

export const FeedQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(12),
  cursor: z.string().optional(),
});

export type FeedQueryDto = z.infer<typeof FeedQuerySchema>;
