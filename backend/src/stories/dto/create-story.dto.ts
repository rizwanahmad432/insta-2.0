import { z } from 'zod';

export const CreateStorySchema = z.object({
  caption: z.string().max(200).optional(),
  mediaType: z.enum(['IMAGE', 'VIDEO']).default('IMAGE'),
});

export type CreateStoryDto = z.infer<typeof CreateStorySchema>;
