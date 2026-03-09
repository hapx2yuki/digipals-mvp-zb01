import { z } from "zod";

import {
  CHANNEL_VALUES,
  CONSENT_STATUS_VALUES,
  PLAN_SORT_FIELDS,
  PLAN_STATUS_VALUES,
  REMINDER_TYPE_VALUES,
  RESPONSE_STATUS_VALUES,
  VISIBILITY_VALUES,
} from "@/lib/constants";
import {
  isoDateTimeSchema,
  paginationQuerySchema,
  searchQuerySchema,
  sortOrderSchema,
} from "@/lib/schemas/common";

const jpySchema = z.coerce.number().int().min(0).max(300000);

export const planListQuerySchema = paginationQuerySchema.extend({
  query: z.string().trim().optional(),
  status: z.enum(PLAN_STATUS_VALUES).optional(),
  area: z.string().trim().optional(),
  visibility: z.enum(VISIBILITY_VALUES).optional(),
  sortBy: z.enum(PLAN_SORT_FIELDS).default("updatedAt"),
  sortOrder: sortOrderSchema,
});

export const createPlanSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(1000),
  meetupTheme: z.string().trim().min(2).max(80),
  area: z.string().trim().min(2).max(40),
  neighborhood: z.string().trim().min(2).max(80),
  budgetPerPersonJpy: jpySchema.min(1000),
  targetGuestCount: z.coerce.number().int().min(2).max(50),
  currentGuestCount: z.coerce.number().int().min(0).max(50).default(0),
  responseDeadlineAt: isoDateTimeSchema,
  visibility: z.enum(VISIBILITY_VALUES).default("private"),
  templateLabel: z.string().trim().max(80).optional(),
  status: z.enum(PLAN_STATUS_VALUES).default("draft"),
});

export const patchPlanSchema = createPlanSchema
  .partial()
  .extend({
    selectedCandidateDateId: z.string().uuid().nullable().optional(),
    selectedVenueId: z.string().uuid().nullable().optional(),
    paymentLinkUrl: z.string().url().nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "更新内容を指定してください。",
  });

export const planSearchQuerySchema = searchQuerySchema.extend({
  status: z.enum(PLAN_STATUS_VALUES).optional(),
});

export const availabilityConsentCreateSchema = z.object({
  guestName: z.string().trim().min(1).max(60),
  guestEmail: z.string().email().optional(),
  channel: z.enum(CHANNEL_VALUES),
  consentStatus: z.enum(CONSENT_STATUS_VALUES).default("granted"),
  note: z.string().trim().max(200).optional(),
});

export const availabilityResponsesCreateSchema = z.object({
  guestName: z.string().trim().min(1).max(60),
  guestEmail: z.string().email().optional(),
  respondedAt: isoDateTimeSchema.optional(),
  responses: z
    .array(
      z.object({
        candidateDateId: z.string().uuid(),
        responseStatus: z.enum(RESPONSE_STATUS_VALUES),
        note: z.string().trim().max(200).optional(),
      }),
    )
    .min(1)
    .max(10),
});

export const reminderCreateSchema = z.object({
  reminderType: z.enum(REMINDER_TYPE_VALUES),
  channel: z.enum(CHANNEL_VALUES),
  scheduledFor: isoDateTimeSchema,
  audienceCount: z.coerce.number().int().min(1).max(100).default(1),
  message: z.string().trim().min(5).max(500),
});

export const candidateDateCreateSchema = z.object({
  label: z.string().trim().min(2).max(40),
  startAt: isoDateTimeSchema,
  endAt: isoDateTimeSchema,
  responseDeadlineAt: isoDateTimeSchema,
}).refine((value) => Date.parse(value.startAt) < Date.parse(value.endAt), {
  message: "開始日時と終了日時の順序が不正です。",
  path: ["endAt"],
});

export const shareLinkSchema = z.object({
  baseUrl: z.string().url().optional(),
  regenerate: z.boolean().optional(),
});

export const shareFinalSchema = z.object({
  baseUrl: z.string().url().optional(),
  message: z.string().trim().max(500).optional(),
});

export const paymentLinkSchema = z.object({
  paymentLinkUrl: z.string().url().optional(),
  baseUrl: z.string().url().optional(),
});

export const memoryCreateSchema = z.object({
  title: z.string().trim().min(2).max(120),
  summary: z.string().trim().min(10).max(1000),
  photoUrl: z.string().url().optional(),
  spendTotalJpy: jpySchema.optional(),
  attendeeCount: z.coerce.number().int().min(0).max(100).optional(),
});

export const reuseTemplateSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  responseDeadlineAt: isoDateTimeSchema.optional(),
});
