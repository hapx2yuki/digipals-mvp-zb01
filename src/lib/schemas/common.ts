import { z } from "zod";

import {
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  SORT_ORDER_VALUES,
} from "@/lib/constants";

export const resourceIdSchema = z.object({
  planId: z.string().uuid("プランIDの形式が不正です。").optional(),
  venueId: z.string().uuid("会場IDの形式が不正です。").optional(),
});

export const isoDateTimeSchema = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), "日時の形式が不正です。");

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
});

export const sortOrderSchema = z.enum(SORT_ORDER_VALUES).default("desc");

export const searchQuerySchema = z.object({
  q: z.string().trim().min(1, "検索キーワードを入力してください。"),
  limit: z.coerce.number().int().min(1).max(20).default(8),
});
