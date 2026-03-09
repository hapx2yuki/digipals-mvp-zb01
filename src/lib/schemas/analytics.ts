import { z } from "zod";

export const analyticsEventCreateSchema = z.object({
  eventName: z.string().trim().min(2).max(80),
  planId: z.string().uuid().optional(),
  actorName: z.string().trim().min(1).max(80).optional(),
  source: z.string().trim().min(2).max(40),
  payload: z.record(z.string(), z.unknown()).optional(),
});
