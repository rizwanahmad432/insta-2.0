import { z } from 'zod';

export const UpdateProfileSchema = z.object({
  fullName: z.string().min(1).max(50).optional(),
  username: z
    .string()
    .min(3)
    .max(20)
    .regex(/^[a-zA-Z0-9_.]+$/)
    .optional(),
  bio: z.string().max(150).optional(),
  website: z.string().url().optional().or(z.literal('')),
  isPrivate: z.boolean().optional(),
});

export type UpdateProfileDto = z.infer<typeof UpdateProfileSchema>;
