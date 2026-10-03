import { z } from 'zod';

export const AdminQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  search: z.string().optional(),
  status: z
    .enum(['PENDING', 'REVIEWED', 'DISMISSED', 'ACTION_TAKEN'])
    .optional(),
});

export type AdminQueryDto = z.infer<typeof AdminQuerySchema>;
