import { z } from 'zod';

export const StoryQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
});

export type StoryQueryDto = z.infer<typeof StoryQuerySchema>;
