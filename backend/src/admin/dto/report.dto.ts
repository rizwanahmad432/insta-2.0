import { z } from 'zod';

export const CreateReportSchema = z.object({
  targetType: z.enum(['POST', 'REEL', 'COMMENT', 'USER', 'STORY']),
  targetId: z.string().min(1),
  reason: z.enum([
    'SPAM',
    'HARASSMENT',
    'HATE_SPEECH',
    'NUDITY',
    'VIOLENCE',
    'FALSE_INFORMATION',
    'OTHER',
  ]),
  description: z.string().max(500).optional(),
});

export const ReviewReportSchema = z.object({
  status: z.enum(['REVIEWED', 'DISMISSED', 'ACTION_TAKEN']),
  takeAction: z.boolean().default(false),
});

export const BanUserSchema = z.object({
  isBanned: z.boolean(),
  reason: z.string().optional(),
});

export const VerifyBadgeSchema = z.object({
  isVerifiedBadge: z.boolean(),
});

export const UpdateRoleSchema = z.object({
  role: z.enum(['USER', 'ADMIN']),
});

export type CreateReportDto = z.infer<typeof CreateReportSchema>;
export type ReviewReportDto = z.infer<typeof ReviewReportSchema>;
export type BanUserDto = z.infer<typeof BanUserSchema>;
export type VerifyBadgeDto = z.infer<typeof VerifyBadgeSchema>;
export type UpdateRoleDto = z.infer<typeof UpdateRoleSchema>;
