import { z } from 'zod';

export const NotificationQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
  unreadOnly: z.coerce.boolean().default(false),
});

export type NotificationQueryDto = z.infer<typeof NotificationQuerySchema>;
