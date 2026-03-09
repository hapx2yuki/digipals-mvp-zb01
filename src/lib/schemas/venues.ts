import { z } from "zod";

import {
  VENUE_SORT_FIELDS,
  VENUE_STATUS_VALUES,
} from "@/lib/constants";
import {
  paginationQuerySchema,
  searchQuerySchema,
  sortOrderSchema,
} from "@/lib/schemas/common";

export const venueListQuerySchema = paginationQuerySchema.extend({
  query: z.string().trim().optional(),
  status: z.enum(VENUE_STATUS_VALUES).optional(),
  area: z.string().trim().optional(),
  sortBy: z.enum(VENUE_SORT_FIELDS).default("rating"),
  sortOrder: sortOrderSchema,
});

export const venueSearchQuerySchema = searchQuerySchema.extend({
  area: z.string().trim().optional(),
});

export const venueSelectSchema = z.object({
  note: z.string().trim().max(200).optional(),
});

export const reserveIntentSchema = z.object({
  contactName: z.string().trim().min(1).max(60),
  expectedSpendJpy: z.coerce.number().int().min(0).max(500000),
  depositJpy: z.coerce.number().int().min(0).max(200000).default(0),
  note: z.string().trim().max(500).optional(),
});

export const reservationConfirmSchema = z.object({
  venueId: z.string().uuid().optional(),
  contactName: z.string().trim().min(1).max(60),
  expectedSpendJpy: z.coerce.number().int().min(0).max(500000),
  depositJpy: z.coerce.number().int().min(0).max(200000).default(0),
  confirmationNumber: z.string().trim().min(2).max(80),
  confirmedAt: z
    .string()
    .refine((value) => !Number.isNaN(Date.parse(value)), "日時の形式が不正です。")
    .optional(),
  note: z.string().trim().max(500).optional(),
});
