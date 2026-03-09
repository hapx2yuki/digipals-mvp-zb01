import { z } from "zod";

export const planIdParamsSchema = z.object({
  planId: z.string().uuid("プランIDの形式が不正です。"),
});

export const planVenueParamsSchema = z.object({
  planId: z.string().uuid("プランIDの形式が不正です。"),
  venueId: z.string().uuid("会場IDの形式が不正です。"),
});
