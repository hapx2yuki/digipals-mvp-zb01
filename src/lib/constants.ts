export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 50;
export const DEFAULT_BASE_URL = "https://digipals.jp";
export const PRIMARY_PROFILE_ID = "00000000-0000-0000-0000-000000000001";
export const PRIMARY_SETTINGS_ID = "00000000-0000-0000-0000-000000000002";

export const PLAN_STATUS_VALUES = [
  "draft",
  "collecting_availability",
  "venue_shortlist",
  "awaiting_reservation",
  "confirmed",
  "completed",
  "cancelled",
] as const;

export const VISIBILITY_VALUES = ["private", "invite_only", "open"] as const;

export const RESPONSE_STATUS_VALUES = [
  "available",
  "maybe",
  "unavailable",
] as const;

export const CONSENT_STATUS_VALUES = ["granted", "pending", "declined"] as const;

export const CHANNEL_VALUES = ["line", "email", "slack", "discord"] as const;

export const VENUE_STATUS_VALUES = [
  "suggested",
  "shortlisted",
  "selected",
  "reserve_intent",
  "confirmed",
  "declined",
] as const;

export const RESERVATION_STATUS_VALUES = [
  "pending",
  "intent_sent",
  "confirmed",
  "cancelled",
] as const;

export const REMINDER_STATUS_VALUES = [
  "scheduled",
  "sent",
  "cancelled",
] as const;

export const REMINDER_TYPE_VALUES = [
  "availability_nudge",
  "venue_follow_up",
  "final_confirmation",
  "payment_reminder",
] as const;

export const ACTIVITY_TYPE_VALUES = [
  "plan_created",
  "availability_shared",
  "venue_shortlisted",
  "reservation_progress",
  "plan_confirmed",
  "memory_saved",
  "settings_updated",
  "profile_updated",
  "analytics_event",
] as const;

export const PLAN_SORT_FIELDS = [
  "updatedAt",
  "createdAt",
  "eventDate",
  "budget",
  "title",
] as const;

export const VENUE_SORT_FIELDS = [
  "updatedAt",
  "rating",
  "budgetMin",
  "budgetMax",
  "name",
] as const;

export const SORT_ORDER_VALUES = ["asc", "desc"] as const;
