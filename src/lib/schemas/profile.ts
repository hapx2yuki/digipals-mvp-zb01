import { z } from "zod";

export const profilePatchSchema = z
  .object({
    displayName: z.string().trim().min(1).max(80).optional(),
    email: z.string().email().optional(),
    teamName: z.string().trim().min(1).max(80).optional(),
    roleTitle: z.string().trim().min(1).max(80).optional(),
    homeArea: z.string().trim().min(1).max(40).optional(),
    preferredStation: z.string().trim().min(1).max(40).optional(),
    bio: z.string().trim().min(10).max(400).optional(),
    avatarUrl: z.string().url().optional().nullable(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "更新内容を指定してください。",
  });
