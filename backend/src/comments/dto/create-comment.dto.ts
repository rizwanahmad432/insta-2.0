import { z } from 'zod';

export const CreateCommentSchema = z.object({
  content: z.string().min(1).max(2200),
  parentId: z.string().optional(),
});

export type CreateCommentDto = z.infer<typeof CreateCommentSchema>;

export const CreateCommentQuerySchema = z.object({
  postId: z.string().optional(),
  reelId: z.string().optional(),
});

export type CreateCommentQueryDto = z.infer<typeof CreateCommentQuerySchema>;
