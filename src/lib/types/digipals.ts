import type { TableRow } from "@/lib/types/database";

export type DataMode = "supabase" | "demo";

export type ProfileRow = TableRow<"profiles">;
export type UserSettingsRow = TableRow<"user_settings">;
export type PlanRow = TableRow<"plans">;
export type CandidateDateRow = TableRow<"plan_candidate_dates">;
export type AvailabilityConsentRow = TableRow<"plan_availability_consents">;
export type AvailabilityResponseRow = TableRow<"plan_availability_responses">;
export type VenueRow = TableRow<"plan_venues">;
export type ReservationRow = TableRow<"plan_reservations">;
export type ReminderRow = TableRow<"plan_reminders">;
export type MemoryRow = TableRow<"plan_memories">;
export type ActivityRow = TableRow<"plan_activities">;
export type AnalyticsEventRow = TableRow<"analytics_events">;

export interface DigipalsSnapshot {
  profiles: ProfileRow[];
  settings: UserSettingsRow[];
  plans: PlanRow[];
  candidateDates: CandidateDateRow[];
  availabilityConsents: AvailabilityConsentRow[];
  availabilityResponses: AvailabilityResponseRow[];
  venues: VenueRow[];
  reservations: ReservationRow[];
  reminders: ReminderRow[];
  memories: MemoryRow[];
  activities: ActivityRow[];
  analyticsEvents: AnalyticsEventRow[];
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  dataSource: DataMode;
  filters?: Record<string, unknown>;
  sort?: {
    field: string;
    order: "asc" | "desc";
  };
}

export interface ListResult<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface PlanSearchItem {
  id: string;
  title: string;
  area: string;
  status: string;
  nextDate: string | null;
}

export interface DashboardSummary {
  totals: {
    plans: number;
    upcoming: number;
    confirmed: number;
    completed: number;
  };
  budgets: {
    averagePerPersonJpy: number;
    projectedTotalJpy: number;
  };
  availability: {
    responseRate: number;
    outstandingGuestCount: number;
  };
  nextPlan: {
    id: string;
    title: string;
    startAt: string | null;
    area: string;
    venueName: string | null;
  } | null;
}

export interface DashboardActivityItem {
  id: string;
  type: string;
  title: string;
  description: string;
  actorName: string;
  createdAt: string;
  planId: string | null;
  planTitle: string | null;
}

export interface AvailabilitySummaryItem {
  candidateDateId: string;
  label: string;
  startAt: string;
  endAt: string;
  availableCount: number;
  maybeCount: number;
  unavailableCount: number;
  responseRate: number;
}

export interface VenueSummary {
  id: string;
  name: string;
  area: string;
  nearestStation: string;
  cuisineCategory: string;
  budgetMinJpy: number;
  budgetMaxJpy: number;
  rating: number;
  status: string;
  privateRoomAvailable: boolean;
  drinkingPlanAvailable: boolean;
  note: string | null;
  websiteUrl: string | null;
  address: string;
  updatedAt: string;
}

export interface PlanSummary {
  id: string;
  title: string;
  description: string;
  status: string;
  meetupTheme: string;
  area: string;
  neighborhood: string;
  budgetPerPersonJpy: number;
  targetGuestCount: number;
  currentGuestCount: number;
  responseDeadlineAt: string;
  eventStartAt: string | null;
  eventEndAt: string | null;
  visibility: string;
  candidateCount: number;
  venueCount: number;
  memoryCount: number;
  availabilityRate: number;
  selectedVenue: VenueSummary | null;
  updatedAt: string;
  createdAt: string;
}

export interface PlanDetail extends PlanSummary {
  shareUrl: string | null;
  finalShareUrl: string | null;
  paymentLinkUrl: string | null;
  templateLabel: string | null;
  candidateDates: CandidateDateRow[];
  reminders: ReminderRow[];
  reservations: ReservationRow[];
  venues: VenueSummary[];
  memories: MemoryRow[];
  nextStep: {
    code: string;
    title: string;
    detail: string;
  };
}

export interface PlanStats {
  totalPlans: number;
  byStatus: Record<string, number>;
  byArea: Record<string, number>;
  averageBudgetPerPersonJpy: number;
  totalProjectedSpendJpy: number;
}

export interface AvailabilitySnapshot {
  responses: AvailabilityResponseRow[];
  consents: AvailabilityConsentRow[];
  summary: AvailabilitySummaryItem[];
}

export interface ProviderResult<T> {
  data: T;
  mode: DataMode;
}
