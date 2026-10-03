import { z } from 'zod';

export const UpdatePostSchema = z.object({
  caption: z.string().max(2200).optional(),
  location: z.string().max(100).optional(),
});

export type UpdatePostDto = z.infer<typeof UpdatePostSchema>;
