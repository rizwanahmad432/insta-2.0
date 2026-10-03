import { z } from 'zod';

export const CommentQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
  postId: z.string().optional(),
  reelId: z.string().optional(),
});

export type CommentQueryDto = z.infer<typeof CommentQuerySchema>;

export const ReplyQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
});

export type ReplyQueryDto = z.infer<typeof ReplyQuerySchema>;
