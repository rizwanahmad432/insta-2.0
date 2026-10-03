import { z } from 'zod';

export const UpdateReelSchema = z.object({
  caption: z.string().max(2200).optional(),
  audioName: z.string().max(100).optional(),
});

export type UpdateReelDto = z.infer<typeof UpdateReelSchema>;
