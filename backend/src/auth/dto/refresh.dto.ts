import { z } from 'zod';

export const RefreshSchema = z.object({
  userId: z.string().min(1),
  refreshToken: z.string().min(1),
});

export type RefreshDto = z.infer<typeof RefreshSchema>;
