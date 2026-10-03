import { z } from 'zod';

export const MessageQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(30),
});

export type MessageQueryDto = z.infer<typeof MessageQuerySchema>;
