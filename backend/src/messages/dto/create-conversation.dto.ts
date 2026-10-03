import { z } from 'zod';

export const CreateConversationSchema = z.object({
  participantId: z.string().min(1),
});

export type CreateConversationDto = z.infer<typeof CreateConversationSchema>;
