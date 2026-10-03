import { z } from 'zod';

export const CreateReelSchema = z.object({
  caption: z.string().max(2200).optional(),
  audioName: z.string().max(100).optional(),
  hashtags: z
    .preprocess((val) => {
      if (typeof val === 'string') {
        try {
          const parsed = JSON.parse(val);
          if (Array.isArray(parsed)) return parsed;
        } catch {}
        if (val.trim() === '') return [];
        return val.split(',').map((s) => s.trim());
      }
      return val;
    }, z.array(z.string().min(1).max(50)).max(30).optional()),
});

export type CreateReelDto = z.infer<typeof CreateReelSchema>;
