import { z } from 'zod';

export const LikeTargetSchema = z.object({
  targetType: z.enum(['post', 'reel', 'comment']),
  targetId: z.string().min(1),
});

export type LikeTargetDto = z.infer<typeof LikeTargetSchema>;

export const LikeQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
});

export type LikeQueryDto = z.infer<typeof LikeQuerySchema>;
