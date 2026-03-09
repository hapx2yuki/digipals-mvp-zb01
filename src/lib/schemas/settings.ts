import { z } from "zod";

export const settingsPatchSchema = z
  .object({
    defaultGuestSize: z.coerce.number().int().min(2).max(50).optional(),
    defaultBudgetJpy: z.coerce.number().int().min(1000).max(300000).optional(),
    preferredAreas: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
    defaultReminderHours: z.array(z.coerce.number().int().min(1).max(168)).max(5).optional(),
    notificationsEmail: z.boolean().optional(),
    notificationsLine: z.boolean().optional(),
    timezone: z.string().trim().min(2).max(80).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "更新内容を指定してください。",
  });
