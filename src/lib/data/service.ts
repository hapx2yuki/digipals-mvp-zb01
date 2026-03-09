import {
  DEFAULT_BASE_URL,
  DEFAULT_PAGE_SIZE,
  PRIMARY_PROFILE_ID,
  PRIMARY_SETTINGS_ID,
} from "@/lib/constants";
import { AppError } from "@/lib/data/http";
import { getDataProvider } from "@/lib/data/provider";
import type { Json, TableInsert } from "@/lib/types/database";
import type {
  AvailabilitySummaryItem,
  DashboardActivityItem,
  DashboardSummary,
  DigipalsSnapshot,
  ListResult,
  PaginationMeta,
  PlanDetail,
  PlanRow,
  PlanSearchItem,
  PlanStats,
  PlanSummary,
  ProviderResult,
  VenueRow,
  VenueSummary,
} from "@/lib/types/digipals";

type SortOrder = "asc" | "desc";

type PlanListQuery = {
  page: number;
  pageSize: number;
  query?: string;
  status?: string;
  area?: string;
  visibility?: string;
  sortBy: "updatedAt" | "createdAt" | "eventDate" | "budget" | "title";
  sortOrder: SortOrder;
};

type VenueListQuery = {
  page: number;
  pageSize: number;
  query?: string;
  status?: string;
  area?: string;
  sortBy: "updatedAt" | "rating" | "budgetMin" | "budgetMax" | "name";
  sortOrder: SortOrder;
};

function nowIso() {
  return new Date().toISOString();
}

function createId() {
  return globalThis.crypto.randomUUID();
}

function toJsonObject(value?: Record<string, unknown> | null): Json | null {
  if (!value) {
    return null;
  }

  return value as Json;
}

function normalizeText(value?: string | null) {
  const normalized = value?.trim();
  return normalized ? normalized.toLowerCase() : "";
}

function matchesQuery(query: string | undefined, ...fields: Array<string | null | undefined>) {
  const keyword = normalizeText(query);

  if (!keyword) {
    return true;
  }

  return fields.some((field) => normalizeText(field).includes(keyword));
}

function compareValues(
  left: number | string | null,
  right: number | string | null,
  order: SortOrder,
) {
  const leftValue = left ?? "";
  const rightValue = right ?? "";

  if (typeof leftValue === "number" && typeof rightValue === "number") {
    return order === "asc" ? leftValue - rightValue : rightValue - leftValue;
  }

  return order === "asc"
    ? String(leftValue).localeCompare(String(rightValue), "ja")
    : String(rightValue).localeCompare(String(leftValue), "ja");
}

function paginate<T>(
  items: T[],
  page: number,
  pageSize: number,
  mode: ProviderResult<unknown>["mode"],
  filters?: Record<string, unknown>,
  sort?: PaginationMeta["sort"],
): ListResult<T> {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    meta: {
      page: safePage,
      pageSize,
      totalItems,
      totalPages,
      hasNextPage: safePage < totalPages,
      hasPreviousPage: safePage > 1,
      dataSource: mode,
      filters,
      sort,
    },
  };
}

function latestByKey<T>(
  items: T[],
  getKey: (item: T) => string,
  getTimestamp: (item: T) => string,
) {
  const ordered = [...items].sort(
    (left, right) => Date.parse(getTimestamp(right)) - Date.parse(getTimestamp(left)),
  );
  const map = new Map<string, T>();

  for (const item of ordered) {
    const key = getKey(item);

    if (!map.has(key)) {
      map.set(key, item);
    }
  }

  return [...map.values()];
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function roundRate(numerator: number, denominator: number) {
  if (denominator <= 0) {
    return 0;
  }

  return Math.round((numerator / denominator) * 1000) / 10;
}

function getCandidateDates(snapshot: DigipalsSnapshot, planId: string) {
  return snapshot.candidateDates
    .filter((candidateDate) => candidateDate.plan_id === planId)
    .sort((left, right) => Date.parse(left.start_at) - Date.parse(right.start_at));
}

function getVenues(snapshot: DigipalsSnapshot, planId: string) {
  return snapshot.venues
    .filter((venue) => venue.plan_id === planId)
    .sort((left, right) => Date.parse(right.updated_at) - Date.parse(left.updated_at));
}

function getReminders(snapshot: DigipalsSnapshot, planId: string) {
  return snapshot.reminders
    .filter((reminder) => reminder.plan_id === planId)
    .sort((left, right) => Date.parse(right.scheduled_for) - Date.parse(left.scheduled_for));
}

function getReservations(snapshot: DigipalsSnapshot, planId: string) {
  return snapshot.reservations
    .filter((reservation) => reservation.plan_id === planId)
    .sort((left, right) => Date.parse(right.updated_at) - Date.parse(left.updated_at));
}

function getMemories(snapshot: DigipalsSnapshot, planId: string) {
  return snapshot.memories
    .filter((memory) => memory.plan_id === planId)
    .sort((left, right) => Date.parse(right.created_at) - Date.parse(left.created_at));
}

function getAvailabilityConsents(snapshot: DigipalsSnapshot, planId: string) {
  const rows = snapshot.availabilityConsents.filter((consent) => consent.plan_id === planId);

  return latestByKey(
    rows,
    (row) => row.guest_email ?? `${row.plan_id}:${row.guest_name}`,
    (row) => row.consented_at ?? row.created_at,
  );
}

function getAvailabilityResponses(snapshot: DigipalsSnapshot, planId: string) {
  const rows = snapshot.availabilityResponses.filter(
    (response) => response.plan_id === planId,
  );

  return latestByKey(
    rows,
    (row) =>
      `${row.candidate_date_id}:${row.guest_email ?? `${row.plan_id}:${row.guest_name}`}`,
    (row) => row.responded_at,
  );
}

function mapVenue(venue: VenueRow): VenueSummary {
  return {
    id: venue.id,
    name: venue.name,
    area: venue.area,
    nearestStation: venue.nearest_station,
    cuisineCategory: venue.cuisine_category,
    budgetMinJpy: venue.budget_min_jpy,
    budgetMaxJpy: venue.budget_max_jpy,
    rating: venue.rating,
    status: venue.status,
    privateRoomAvailable: venue.private_room_available,
    drinkingPlanAvailable: venue.drinking_plan_available,
    note: venue.note,
    websiteUrl: venue.website_url,
    address: venue.address,
    updatedAt: venue.updated_at,
  };
}

function buildAvailabilitySummary(
  plan: PlanRow,
  snapshot: DigipalsSnapshot,
): {
  invitedCount: number;
  respondedGuestCount: number;
  outstandingGuestCount: number;
  responseRate: number;
  summary: AvailabilitySummaryItem[];
} {
  const candidateDates = getCandidateDates(snapshot, plan.id);
  const latestResponses = getAvailabilityResponses(snapshot, plan.id);
  const latestConsents = getAvailabilityConsents(snapshot, plan.id);
  const invitedCount = Math.max(
    latestConsents.length,
    latestByKey(
      latestResponses,
      (response) => response.guest_email ?? `${response.plan_id}:${response.guest_name}`,
      (response) => response.responded_at,
    ).length,
    plan.target_guest_count,
  );
  const respondedGuestCount = latestByKey(
    latestResponses,
    (response) => response.guest_email ?? `${response.plan_id}:${response.guest_name}`,
    (response) => response.responded_at,
  ).length;

  const summary = candidateDates.map((candidateDate) => {
    const responses = latestResponses.filter(
      (response) => response.candidate_date_id === candidateDate.id,
    );
    const availableCount = responses.filter(
      (response) => response.response_status === "available",
    ).length;
    const maybeCount = responses.filter(
      (response) => response.response_status === "maybe",
    ).length;
    const unavailableCount = responses.filter(
      (response) => response.response_status === "unavailable",
    ).length;

    return {
      candidateDateId: candidateDate.id,
      label: candidateDate.label,
      startAt: candidateDate.start_at,
      endAt: candidateDate.end_at,
      availableCount,
      maybeCount,
      unavailableCount,
      responseRate: roundRate(responses.length, invitedCount),
    };
  });

  return {
    invitedCount,
    respondedGuestCount,
    outstandingGuestCount: Math.max(invitedCount - respondedGuestCount, 0),
    responseRate: roundRate(respondedGuestCount, invitedCount),
    summary,
  };
}

function buildSelectedVenue(plan: PlanRow, snapshot: DigipalsSnapshot) {
  if (!plan.selected_venue_id) {
    return null;
  }

  const venue = snapshot.venues.find((row) => row.id === plan.selected_venue_id);
  return venue ? mapVenue(venue) : null;
}

function buildNextStep(plan: PlanRow, snapshot: DigipalsSnapshot) {
  const candidateDates = getCandidateDates(snapshot, plan.id);
  const availability = buildAvailabilitySummary(plan, snapshot);
  const reservations = getReservations(snapshot, plan.id);
  const confirmedReservation = reservations.find(
    (reservation) => reservation.status === "confirmed",
  );

  switch (plan.status) {
    case "draft":
      return {
        code: "add_candidate_dates",
        title: "候補日を追加",
        detail: `現在の候補日は ${candidateDates.length} 件です。まず 2 件以上を作成してください。`,
      };
    case "collecting_availability":
      return {
        code: "follow_up_availability",
        title: "未回答者へリマインド送信",
        detail: `未回答は ${availability.outstandingGuestCount} 名です。回答締切前に再送してください。`,
      };
    case "venue_shortlist":
      return {
        code: "select_venue",
        title: "会場を1件に絞る",
        detail: "ショートリスト済みです。予算とアクセス条件で本命候補を決めてください。",
      };
    case "awaiting_reservation":
      return {
        code: "confirm_reservation",
        title: "予約確定を取る",
        detail: "仮押さえ済みのため、人数確定後に店舗へ本予約連絡を入れてください。",
      };
    case "confirmed":
      return {
        code: plan.payment_link_url ? "share_final" : "prepare_payment_link",
        title: plan.payment_link_url ? "最終案内を共有" : "支払いリンクを用意",
        detail: plan.payment_link_url
          ? "参加者向けに最終案内を送って確定情報を共有してください。"
          : "必要であれば会費回収用のリンクを発行してください。",
      };
    case "completed":
      return {
        code: "save_retro",
        title: "振り返りを残す",
        detail: "次回に再利用できるよう、会場評価と参加者反応をメモに残してください。",
      };
    case "cancelled":
      return {
        code: "reuse_template",
        title: "テンプレートとして再利用",
        detail: "今回の設定をテンプレート化して次回企画に転用できます。",
      };
    default:
      return {
        code: "review",
        title: "状況を確認",
        detail: confirmedReservation
          ? "予約状況を確認してください。"
          : "プランの進行状況を確認してください。",
      };
  }
}

function buildPlanSummary(plan: PlanRow, snapshot: DigipalsSnapshot): PlanSummary {
  const candidateDates = getCandidateDates(snapshot, plan.id);
  const venues = getVenues(snapshot, plan.id);
  const memories = getMemories(snapshot, plan.id);
  const availability = buildAvailabilitySummary(plan, snapshot);

  return {
    id: plan.id,
    title: plan.title,
    description: plan.description,
    status: plan.status,
    meetupTheme: plan.meetup_theme,
    area: plan.area,
    neighborhood: plan.neighborhood,
    budgetPerPersonJpy: plan.budget_per_person_jpy,
    targetGuestCount: plan.target_guest_count,
    currentGuestCount: plan.current_guest_count,
    responseDeadlineAt: plan.response_deadline_at,
    eventStartAt: plan.event_start_at,
    eventEndAt: plan.event_end_at,
    visibility: plan.visibility,
    candidateCount: candidateDates.length,
    venueCount: venues.length,
    memoryCount: memories.length,
    availabilityRate: availability.responseRate,
    selectedVenue: buildSelectedVenue(plan, snapshot),
    updatedAt: plan.updated_at,
    createdAt: plan.created_at,
  };
}

function buildPlanDetail(plan: PlanRow, snapshot: DigipalsSnapshot): PlanDetail {
  const planSummary = buildPlanSummary(plan, snapshot);

  return {
    ...planSummary,
    shareUrl: plan.share_url,
    finalShareUrl: plan.final_share_url,
    paymentLinkUrl: plan.payment_link_url,
    templateLabel: plan.template_label,
    candidateDates: getCandidateDates(snapshot, plan.id),
    reminders: getReminders(snapshot, plan.id),
    reservations: getReservations(snapshot, plan.id),
    venues: getVenues(snapshot, plan.id).map(mapVenue),
    memories: getMemories(snapshot, plan.id),
    nextStep: buildNextStep(plan, snapshot),
  };
}

function assertPlan(snapshot: DigipalsSnapshot, planId: string) {
  const plan = snapshot.plans.find((row) => row.id === planId);

  if (!plan) {
    throw new AppError(404, "対象のプランが見つかりません。", "plan_not_found");
  }

  return plan;
}

function assertVenue(snapshot: DigipalsSnapshot, planId: string, venueId: string) {
  const venue = snapshot.venues.find(
    (row) => row.id === venueId && row.plan_id === planId,
  );

  if (!venue) {
    throw new AppError(404, "対象の会場が見つかりません。", "venue_not_found");
  }

  return venue;
}

async function touchPlan(planId: string) {
  const provider = getDataProvider();
  const timestamp = nowIso();

  await provider.updateRow("plans", planId, {
    updated_at: timestamp,
    last_activity_at: timestamp,
  });
}

async function addActivity(input: {
  planId?: string | null;
  activityType: string;
  title: string;
  description: string;
  actorName: string;
  metadata?: Record<string, unknown>;
}) {
  const provider = getDataProvider();

  await provider.insertRow("plan_activities", {
    id: createId(),
    plan_id: input.planId ?? null,
    activity_type: input.activityType,
    title: input.title,
    description: input.description,
    actor_name: input.actorName,
    metadata: toJsonObject(input.metadata),
    created_at: nowIso(),
  });

  if (input.planId) {
    await touchPlan(input.planId);
  }
}

async function getSnapshot() {
  return getDataProvider().getSnapshot();
}

function makeShareUrl(baseUrl: string | undefined, path: string, token: string) {
  const root = (baseUrl ?? DEFAULT_BASE_URL).replace(/\/$/, "");
  return `${root}${path}/${token}`;
}

function createPlanInsert(input: {
  title: string;
  description: string;
  meetupTheme: string;
  area: string;
  neighborhood: string;
  budgetPerPersonJpy: number;
  targetGuestCount: number;
  currentGuestCount: number;
  responseDeadlineAt: string;
  visibility: string;
  templateLabel?: string;
  status: string;
}): TableInsert<"plans"> {
  const id = createId();
  const timestamp = nowIso();

  return {
    id,
    profile_id: PRIMARY_PROFILE_ID,
    title: input.title,
    slug: `plan-${timestamp.slice(0, 10)}-${id.slice(0, 8)}`,
    description: input.description,
    meetup_theme: input.meetupTheme,
    area: input.area,
    neighborhood: input.neighborhood,
    budget_per_person_jpy: input.budgetPerPersonJpy,
    target_guest_count: input.targetGuestCount,
    current_guest_count: input.currentGuestCount,
    response_deadline_at: input.responseDeadlineAt,
    visibility: input.visibility,
    template_label: input.templateLabel ?? null,
    status: input.status,
    selected_candidate_date_id: null,
    selected_venue_id: null,
    event_start_at: null,
    event_end_at: null,
    share_token: null,
    share_url: null,
    final_share_token: null,
    final_share_url: null,
    payment_link_url: null,
    created_at: timestamp,
    updated_at: timestamp,
    last_activity_at: timestamp,
    archived_at: null,
  };
}

export async function getDashboardSummary() {
  const snapshotResult = await getSnapshot();
  const upcoming = snapshotResult.data.plans.filter(
    (plan) => plan.event_start_at && Date.parse(plan.event_start_at) >= Date.now(),
  );
  const nextUpcoming = [...upcoming].sort((left, right) => {
    return Date.parse(left.event_start_at ?? "") - Date.parse(right.event_start_at ?? "");
  })[0];
  const allSummaries = snapshotResult.data.plans.map((plan) =>
    buildPlanSummary(plan, snapshotResult.data),
  );
  const totalProjectedSpendJpy = sum(
    snapshotResult.data.plans.map(
      (plan) => plan.budget_per_person_jpy * Math.max(plan.current_guest_count, 1),
    ),
  );
  const averageBudgetPerPersonJpy = Math.round(
    sum(snapshotResult.data.plans.map((plan) => plan.budget_per_person_jpy)) /
      Math.max(snapshotResult.data.plans.length, 1),
  );
  const aggregateAvailability = snapshotResult.data.plans.reduce(
    (accumulator, plan) => {
      const availability = buildAvailabilitySummary(plan, snapshotResult.data);
      return {
        invited: accumulator.invited + availability.invitedCount,
        responded: accumulator.responded + availability.respondedGuestCount,
      };
    },
    { invited: 0, responded: 0 },
  );

  const summary: DashboardSummary = {
    totals: {
      plans: snapshotResult.data.plans.length,
      upcoming: upcoming.length,
      confirmed: snapshotResult.data.plans.filter((plan) => plan.status === "confirmed").length,
      completed: snapshotResult.data.plans.filter((plan) => plan.status === "completed").length,
    },
    budgets: {
      averagePerPersonJpy: averageBudgetPerPersonJpy,
      projectedTotalJpy: totalProjectedSpendJpy,
    },
    availability: {
      responseRate: roundRate(
        aggregateAvailability.responded,
        aggregateAvailability.invited,
      ),
      outstandingGuestCount: Math.max(
        aggregateAvailability.invited - aggregateAvailability.responded,
        0,
      ),
    },
    nextPlan: nextUpcoming
      ? {
          id: nextUpcoming.id,
          title: nextUpcoming.title,
          startAt: nextUpcoming.event_start_at,
          area: nextUpcoming.area,
          venueName: buildSelectedVenue(nextUpcoming, snapshotResult.data)?.name ?? null,
        }
      : allSummaries[0]
        ? {
            id: allSummaries[0].id,
            title: allSummaries[0].title,
            startAt: allSummaries[0].eventStartAt,
            area: allSummaries[0].area,
            venueName: allSummaries[0].selectedVenue?.name ?? null,
          }
        : null,
  };

  return {
    data: summary,
    mode: snapshotResult.mode,
  };
}

export async function getDashboardActivity(page = 1, pageSize = DEFAULT_PAGE_SIZE) {
  const snapshotResult = await getSnapshot();
  const items: DashboardActivityItem[] = [...snapshotResult.data.activities]
    .sort((left, right) => Date.parse(right.created_at) - Date.parse(left.created_at))
    .map((activity) => ({
      id: activity.id,
      type: activity.activity_type,
      title: activity.title,
      description: activity.description,
      actorName: activity.actor_name,
      createdAt: activity.created_at,
      planId: activity.plan_id,
      planTitle:
        snapshotResult.data.plans.find((plan) => plan.id === activity.plan_id)?.title ?? null,
    }));

  return paginate(items, page, pageSize, snapshotResult.mode, undefined, {
    field: "createdAt",
    order: "desc",
  });
}

export async function listPlans(query: PlanListQuery) {
  const snapshotResult = await getSnapshot();
  let items = snapshotResult.data.plans.map((plan) =>
    buildPlanSummary(plan, snapshotResult.data),
  );

  items = items.filter(
    (item) =>
      (!query.status || item.status === query.status) &&
      (!query.area || item.area === query.area) &&
      (!query.visibility || item.visibility === query.visibility) &&
      matchesQuery(
        query.query,
        item.title,
        item.description,
        item.area,
        item.meetupTheme,
        item.neighborhood,
      ),
  );

  const sortAccessors = {
    updatedAt: (item: PlanSummary) => item.updatedAt,
    createdAt: (item: PlanSummary) => item.createdAt,
    eventDate: (item: PlanSummary) => item.eventStartAt ?? item.responseDeadlineAt,
    budget: (item: PlanSummary) => item.budgetPerPersonJpy,
    title: (item: PlanSummary) => item.title,
  };

  items.sort((left, right) =>
    compareValues(
      sortAccessors[query.sortBy](left),
      sortAccessors[query.sortBy](right),
      query.sortOrder,
    ),
  );

  return paginate(items, query.page, query.pageSize, snapshotResult.mode, {
    query: query.query,
    status: query.status,
    area: query.area,
    visibility: query.visibility,
  }, {
    field: query.sortBy,
    order: query.sortOrder,
  });
}

export async function createPlan(input: Parameters<typeof createPlanInsert>[0]) {
  const provider = getDataProvider();
  const inserted = await provider.insertRow("plans", createPlanInsert(input));

  await addActivity({
    planId: inserted.data.id,
    activityType: "plan_created",
    title: "新しいプランを作成",
    description: `${input.title} を作成しました。`,
    actorName: "山田 真由",
    metadata: { area: input.area, theme: input.meetupTheme },
  });

  const snapshotResult = await provider.getSnapshot();
  const plan = assertPlan(snapshotResult.data, inserted.data.id);

  return {
    data: buildPlanDetail(plan, snapshotResult.data),
    mode: inserted.mode,
  };
}

export async function searchPlans(query: { q: string; limit: number; status?: string }) {
  const snapshotResult = await getSnapshot();
  const items: PlanSearchItem[] = snapshotResult.data.plans
    .filter(
      (plan) =>
        (!query.status || plan.status === query.status) &&
        matchesQuery(
          query.q,
          plan.title,
          plan.description,
          plan.area,
          plan.neighborhood,
          plan.meetup_theme,
        ),
    )
    .sort((left, right) => Date.parse(right.updated_at) - Date.parse(left.updated_at))
    .slice(0, query.limit)
    .map((plan) => ({
      id: plan.id,
      title: plan.title,
      area: plan.area,
      status: plan.status,
      nextDate: getCandidateDates(snapshotResult.data, plan.id)[0]?.start_at ?? null,
    }));

  return paginate(items, 1, query.limit, snapshotResult.mode, {
    q: query.q,
    status: query.status,
  }, {
    field: "updatedAt",
    order: "desc",
  });
}

export async function getPlanStats() {
  const snapshotResult = await getSnapshot();
  const byStatus = Object.fromEntries(
    snapshotResult.data.plans.reduce<Map<string, number>>((map, plan) => {
      map.set(plan.status, (map.get(plan.status) ?? 0) + 1);
      return map;
    }, new Map()),
  );
  const byArea = Object.fromEntries(
    snapshotResult.data.plans.reduce<Map<string, number>>((map, plan) => {
      map.set(plan.area, (map.get(plan.area) ?? 0) + 1);
      return map;
    }, new Map()),
  );
  const stats: PlanStats = {
    totalPlans: snapshotResult.data.plans.length,
    byStatus,
    byArea,
    averageBudgetPerPersonJpy: Math.round(
      sum(snapshotResult.data.plans.map((plan) => plan.budget_per_person_jpy)) /
        Math.max(snapshotResult.data.plans.length, 1),
    ),
    totalProjectedSpendJpy: sum(
      snapshotResult.data.plans.map(
        (plan) => plan.budget_per_person_jpy * Math.max(plan.current_guest_count, 1),
      ),
    ),
  };

  return {
    data: stats,
    mode: snapshotResult.mode,
  };
}

export async function getPlanDetail(planId: string) {
  const snapshotResult = await getSnapshot();
  const plan = assertPlan(snapshotResult.data, planId);

  return {
    data: buildPlanDetail(plan, snapshotResult.data),
    mode: snapshotResult.mode,
  };
}

export async function patchPlan(
  planId: string,
  input: {
    title?: string;
    description?: string;
    meetupTheme?: string;
    area?: string;
    neighborhood?: string;
    budgetPerPersonJpy?: number;
    targetGuestCount?: number;
    currentGuestCount?: number;
    responseDeadlineAt?: string;
    visibility?: string;
    templateLabel?: string;
    status?: string;
    selectedCandidateDateId?: string | null;
    selectedVenueId?: string | null;
    paymentLinkUrl?: string | null;
  },
) {
  const provider = getDataProvider();
  const updateResult = await provider.updateRow("plans", planId, {
    title: input.title,
    description: input.description,
    meetup_theme: input.meetupTheme,
    area: input.area,
    neighborhood: input.neighborhood,
    budget_per_person_jpy: input.budgetPerPersonJpy,
    target_guest_count: input.targetGuestCount,
    current_guest_count: input.currentGuestCount,
    response_deadline_at: input.responseDeadlineAt,
    visibility: input.visibility,
    template_label: input.templateLabel,
    status: input.status,
    selected_candidate_date_id: input.selectedCandidateDateId,
    selected_venue_id: input.selectedVenueId,
    payment_link_url: input.paymentLinkUrl,
    updated_at: nowIso(),
    last_activity_at: nowIso(),
  });

  if (!updateResult.data) {
    throw new AppError(404, "対象のプランが見つかりません。", "plan_not_found");
  }

  await addActivity({
    planId,
    activityType: "reservation_progress",
    title: "プラン内容を更新",
    description: `${updateResult.data.title} の基本情報を更新しました。`,
    actorName: "山田 真由",
    metadata: input,
  });

  const snapshotResult = await provider.getSnapshot();
  const plan = assertPlan(snapshotResult.data, planId);

  return {
    data: buildPlanDetail(plan, snapshotResult.data),
    mode: updateResult.mode,
  };
}

export async function deletePlan(planId: string) {
  const provider = getDataProvider();
  const deleteResult = await provider.deleteRow("plans", planId);

  if (!deleteResult.data) {
    throw new AppError(404, "対象のプランが見つかりません。", "plan_not_found");
  }

  return {
    data: { deleted: true, planId },
    mode: deleteResult.mode,
  };
}

export async function getPlanNextStep(planId: string) {
  const snapshotResult = await getSnapshot();
  const plan = assertPlan(snapshotResult.data, planId);
  const availability = buildAvailabilitySummary(plan, snapshotResult.data);

  return {
    data: {
      ...buildNextStep(plan, snapshotResult.data),
      availability,
    },
    mode: snapshotResult.mode,
  };
}

export async function getShareLink(planId: string, input?: { baseUrl?: string; regenerate?: boolean }) {
  const provider = getDataProvider();
  const snapshotResult = await provider.getSnapshot();
  const plan = assertPlan(snapshotResult.data, planId);
  const token =
    input?.regenerate || !plan.share_token ? createId().slice(0, 12) : plan.share_token;
  const shareUrl = makeShareUrl(input?.baseUrl, "/share", token);

  if (input?.regenerate || !plan.share_url) {
    await provider.updateRow("plans", planId, {
      share_token: token,
      share_url: shareUrl,
      updated_at: nowIso(),
      last_activity_at: nowIso(),
    });
  }

  return {
    data: {
      shareToken: token,
      shareUrl,
    },
    mode: snapshotResult.mode,
  };
}

export async function getAvailabilitySummary(planId: string) {
  const snapshotResult = await getSnapshot();
  const plan = assertPlan(snapshotResult.data, planId);
  const availability = buildAvailabilitySummary(plan, snapshotResult.data);

  return {
    data: availability,
    mode: snapshotResult.mode,
  };
}

export async function listAvailabilityConsents(planId: string) {
  const snapshotResult = await getSnapshot();
  assertPlan(snapshotResult.data, planId);

  const consents = getAvailabilityConsents(snapshotResult.data, planId).sort(
    (left, right) =>
      Date.parse(right.consented_at ?? right.created_at) -
      Date.parse(left.consented_at ?? left.created_at),
  );

  return paginate(consents, 1, consents.length || DEFAULT_PAGE_SIZE, snapshotResult.mode, {
    planId,
  }, {
    field: "consentedAt",
    order: "desc",
  });
}

export async function createAvailabilityConsent(
  planId: string,
  input: {
    guestName: string;
    guestEmail?: string;
    channel: string;
    consentStatus: string;
    note?: string;
  },
) {
  const provider = getDataProvider();
  const snapshotResult = await provider.getSnapshot();
  assertPlan(snapshotResult.data, planId);

  const inserted = await provider.insertRow("plan_availability_consents", {
    id: createId(),
    plan_id: planId,
    guest_name: input.guestName,
    guest_email: input.guestEmail ?? null,
    channel: input.channel,
    consent_status: input.consentStatus,
    consented_at: input.consentStatus === "granted" ? nowIso() : null,
    note: input.note ?? null,
    created_at: nowIso(),
  });

  await addActivity({
    planId,
    activityType: "availability_shared",
    title: "共有同意を記録",
    description: `${input.guestName} さんの共有同意を更新しました。`,
    actorName: "山田 真由",
    metadata: { consentStatus: input.consentStatus },
  });

  return inserted;
}

export async function listAvailabilityResponses(planId: string) {
  const snapshotResult = await getSnapshot();
  assertPlan(snapshotResult.data, planId);

  const responses = getAvailabilityResponses(snapshotResult.data, planId).sort(
    (left, right) => Date.parse(right.responded_at) - Date.parse(left.responded_at),
  );

  return paginate(responses, 1, responses.length || DEFAULT_PAGE_SIZE, snapshotResult.mode, {
    planId,
  }, {
    field: "respondedAt",
    order: "desc",
  });
}

export async function createAvailabilityResponses(
  planId: string,
  input: {
    guestName: string;
    guestEmail?: string;
    respondedAt?: string;
    responses: Array<{
      candidateDateId: string;
      responseStatus: string;
      note?: string;
    }>;
  },
) {
  const provider = getDataProvider();
  const snapshotResult = await provider.getSnapshot();
  assertPlan(snapshotResult.data, planId);

  for (const response of input.responses) {
    const candidateDate = snapshotResult.data.candidateDates.find(
      (row) => row.id === response.candidateDateId && row.plan_id === planId,
    );

    if (!candidateDate) {
      throw new AppError(404, "対象の候補日が見つかりません。", "candidate_date_not_found");
    }

    await provider.insertRow("plan_availability_responses", {
      id: createId(),
      plan_id: planId,
      candidate_date_id: response.candidateDateId,
      guest_name: input.guestName,
      guest_email: input.guestEmail ?? null,
      response_status: response.responseStatus,
      note: response.note ?? null,
      responded_at: input.respondedAt ?? nowIso(),
      created_at: nowIso(),
    });
  }

  await addActivity({
    planId,
    activityType: "availability_shared",
    title: "候補日回答を記録",
    description: `${input.guestName} さんの候補日回答を記録しました。`,
    actorName: "山田 真由",
    metadata: { count: input.responses.length },
  });

  return getAvailabilitySummary(planId);
}

export async function listReminders(planId: string) {
  const snapshotResult = await getSnapshot();
  assertPlan(snapshotResult.data, planId);
  const reminders = getReminders(snapshotResult.data, planId);

  return paginate(reminders, 1, reminders.length || DEFAULT_PAGE_SIZE, snapshotResult.mode, {
    planId,
  }, {
    field: "scheduledFor",
    order: "desc",
  });
}

export async function createReminder(
  planId: string,
  input: {
    reminderType: string;
    channel: string;
    scheduledFor: string;
    audienceCount: number;
    message: string;
  },
) {
  const provider = getDataProvider();
  const snapshotResult = await provider.getSnapshot();
  assertPlan(snapshotResult.data, planId);

  const inserted = await provider.insertRow("plan_reminders", {
    id: createId(),
    plan_id: planId,
    reminder_type: input.reminderType,
    channel: input.channel,
    scheduled_for: input.scheduledFor,
    sent_at: null,
    status: "scheduled",
    audience_count: input.audienceCount,
    message: input.message,
    created_at: nowIso(),
    updated_at: nowIso(),
  });

  await addActivity({
    planId,
    activityType: "reservation_progress",
    title: "リマインドを追加",
    description: `${input.reminderType} 用のリマインドを予約しました。`,
    actorName: "山田 真由",
    metadata: { reminderType: input.reminderType },
  });

  return inserted;
}

export async function listCandidateDates(planId: string) {
  const snapshotResult = await getSnapshot();
  assertPlan(snapshotResult.data, planId);
  const candidateDates = getCandidateDates(snapshotResult.data, planId);

  return paginate(
    candidateDates,
    1,
    candidateDates.length || DEFAULT_PAGE_SIZE,
    snapshotResult.mode,
    { planId },
    { field: "startAt", order: "asc" },
  );
}

export async function createCandidateDate(
  planId: string,
  input: { label: string; startAt: string; endAt: string; responseDeadlineAt: string },
) {
  const provider = getDataProvider();
  const snapshotResult = await provider.getSnapshot();
  assertPlan(snapshotResult.data, planId);

  const inserted = await provider.insertRow("plan_candidate_dates", {
    id: createId(),
    plan_id: planId,
    label: input.label,
    start_at: input.startAt,
    end_at: input.endAt,
    response_deadline_at: input.responseDeadlineAt,
    timezone: "Asia/Tokyo",
    is_locked: false,
    created_at: nowIso(),
    updated_at: nowIso(),
  });

  await addActivity({
    planId,
    activityType: "availability_shared",
    title: "候補日を追加",
    description: `${input.label} を候補日に追加しました。`,
    actorName: "山田 真由",
    metadata: { startAt: input.startAt, endAt: input.endAt },
  });

  return inserted;
}

export async function listPlanVenues(planId: string, query: VenueListQuery) {
  const snapshotResult = await getSnapshot();
  assertPlan(snapshotResult.data, planId);
  let items = getVenues(snapshotResult.data, planId).map(mapVenue);

  items = items.filter(
    (item) =>
      (!query.status || item.status === query.status) &&
      (!query.area || item.area === query.area) &&
      matchesQuery(
        query.query,
        item.name,
        item.area,
        item.nearestStation,
        item.cuisineCategory,
        item.note,
      ),
  );

  const sortAccessors = {
    updatedAt: (item: VenueSummary) => item.updatedAt,
    rating: (item: VenueSummary) => item.rating,
    budgetMin: (item: VenueSummary) => item.budgetMinJpy,
    budgetMax: (item: VenueSummary) => item.budgetMaxJpy,
    name: (item: VenueSummary) => item.name,
  };

  items.sort((left, right) =>
    compareValues(
      sortAccessors[query.sortBy](left),
      sortAccessors[query.sortBy](right),
      query.sortOrder,
    ),
  );

  return paginate(items, query.page, query.pageSize, snapshotResult.mode, {
    planId,
    query: query.query,
    status: query.status,
    area: query.area,
  }, {
    field: query.sortBy,
    order: query.sortOrder,
  });
}

export async function searchPlanVenues(planId: string, query: { q: string; limit: number; area?: string }) {
  const snapshotResult = await getSnapshot();
  assertPlan(snapshotResult.data, planId);

  const items = getVenues(snapshotResult.data, planId)
    .map(mapVenue)
    .filter(
      (venue) =>
        (!query.area || venue.area === query.area) &&
        matchesQuery(
          query.q,
          venue.name,
          venue.area,
          venue.nearestStation,
          venue.cuisineCategory,
          venue.note,
        ),
    )
    .slice(0, query.limit);

  return paginate(items, 1, query.limit, snapshotResult.mode, { q: query.q, planId }, {
    field: "rating",
    order: "desc",
  });
}

export async function getPlanVenueStats(planId: string) {
  const snapshotResult = await getSnapshot();
  assertPlan(snapshotResult.data, planId);
  const venues = getVenues(snapshotResult.data, planId);

  return {
    data: {
      totalVenues: venues.length,
      averageRating:
        Math.round(
          (sum(venues.map((venue) => venue.rating)) / Math.max(venues.length, 1)) * 10,
        ) / 10,
      selectedCount: venues.filter((venue) => venue.status === "selected").length,
      confirmedCount: venues.filter((venue) => venue.status === "confirmed").length,
      priceRange: venues.length
        ? {
            minJpy: Math.min(...venues.map((venue) => venue.budget_min_jpy)),
            maxJpy: Math.max(...venues.map((venue) => venue.budget_max_jpy)),
          }
        : null,
    },
    mode: snapshotResult.mode,
  };
}

export async function selectPlanVenue(
  planId: string,
  venueId: string,
  input?: { note?: string },
) {
  const provider = getDataProvider();
  const snapshotResult = await provider.getSnapshot();
  const plan = assertPlan(snapshotResult.data, planId);
  const selectedVenue = assertVenue(snapshotResult.data, planId, venueId);

  const otherVenues = getVenues(snapshotResult.data, planId).filter((venue) => venue.id !== venueId);

  await provider.updateRow("plan_venues", venueId, {
    status: "selected",
    note: input?.note ?? selectedVenue.note,
    updated_at: nowIso(),
  });

  await Promise.all(
    otherVenues.map((venue) =>
      provider.updateRow("plan_venues", venue.id, {
        status: venue.status === "confirmed" ? "confirmed" : "shortlisted",
        updated_at: nowIso(),
      }),
    ),
  );

  await provider.updateRow("plans", planId, {
    selected_venue_id: venueId,
    status:
      plan.status === "draft" || plan.status === "collecting_availability"
        ? "venue_shortlist"
        : plan.status,
    updated_at: nowIso(),
    last_activity_at: nowIso(),
  });

  await addActivity({
    planId,
    activityType: "venue_shortlisted",
    title: "会場を選択",
    description: `${selectedVenue.name} を本命候補として選択しました。`,
    actorName: "山田 真由",
    metadata: { venueId },
  });

  return getPlanDetail(planId);
}

export async function createReserveIntent(
  planId: string,
  venueId: string,
  input: { contactName: string; expectedSpendJpy: number; depositJpy: number; note?: string },
) {
  const provider = getDataProvider();
  const snapshotResult = await provider.getSnapshot();
  assertPlan(snapshotResult.data, planId);
  const venue = assertVenue(snapshotResult.data, planId, venueId);

  await provider.updateRow("plan_venues", venueId, {
    status: "reserve_intent",
    updated_at: nowIso(),
  });

  const inserted = await provider.insertRow("plan_reservations", {
    id: createId(),
    plan_id: planId,
    venue_id: venueId,
    contact_name: input.contactName,
    status: "intent_sent",
    expected_spend_jpy: input.expectedSpendJpy,
    deposit_jpy: input.depositJpy,
    intent_sent_at: nowIso(),
    confirmed_at: null,
    confirmation_number: null,
    note: input.note ?? null,
    created_at: nowIso(),
    updated_at: nowIso(),
  });

  await provider.updateRow("plans", planId, {
    selected_venue_id: venueId,
    status: "awaiting_reservation",
    updated_at: nowIso(),
    last_activity_at: nowIso(),
  });

  await addActivity({
    planId,
    activityType: "reservation_progress",
    title: "仮押さえ連絡を送信",
    description: `${venue.name} へ仮押さえ連絡を送りました。`,
    actorName: "山田 真由",
    metadata: { venueId, expectedSpendJpy: input.expectedSpendJpy },
  });

  return inserted;
}

export async function confirmReservation(
  planId: string,
  input: {
    venueId?: string;
    contactName: string;
    expectedSpendJpy: number;
    depositJpy: number;
    confirmationNumber: string;
    confirmedAt?: string;
    note?: string;
  },
) {
  const provider = getDataProvider();
  const snapshotResult = await provider.getSnapshot();
  const plan = assertPlan(snapshotResult.data, planId);
  const venueId = input.venueId ?? plan.selected_venue_id;

  if (!venueId) {
    throw new AppError(400, "予約確定前に会場を選択してください。", "venue_required");
  }

  const venue = assertVenue(snapshotResult.data, planId, venueId);
  const existingReservation = getReservations(snapshotResult.data, planId).find(
    (reservation) => reservation.venue_id === venueId,
  );

  if (existingReservation) {
    await provider.updateRow("plan_reservations", existingReservation.id, {
      contact_name: input.contactName,
      status: "confirmed",
      expected_spend_jpy: input.expectedSpendJpy,
      deposit_jpy: input.depositJpy,
      confirmation_number: input.confirmationNumber,
      confirmed_at: input.confirmedAt ?? nowIso(),
      note: input.note ?? existingReservation.note,
      updated_at: nowIso(),
    });
  } else {
    await provider.insertRow("plan_reservations", {
      id: createId(),
      plan_id: planId,
      venue_id: venueId,
      contact_name: input.contactName,
      status: "confirmed",
      expected_spend_jpy: input.expectedSpendJpy,
      deposit_jpy: input.depositJpy,
      confirmation_number: input.confirmationNumber,
      confirmed_at: input.confirmedAt ?? nowIso(),
      intent_sent_at: null,
      note: input.note ?? null,
      created_at: nowIso(),
      updated_at: nowIso(),
    });
  }

  await provider.updateRow("plan_venues", venueId, {
    status: "confirmed",
    updated_at: nowIso(),
  });

  if (plan.selected_candidate_date_id) {
    const candidate = snapshotResult.data.candidateDates.find(
      (row) => row.id === plan.selected_candidate_date_id,
    );

    await provider.updateRow("plans", planId, {
      status: "confirmed",
      selected_venue_id: venueId,
      event_start_at: candidate?.start_at ?? plan.event_start_at,
      event_end_at: candidate?.end_at ?? plan.event_end_at,
      updated_at: nowIso(),
      last_activity_at: nowIso(),
    });
  } else {
    await provider.updateRow("plans", planId, {
      status: "confirmed",
      selected_venue_id: venueId,
      updated_at: nowIso(),
      last_activity_at: nowIso(),
    });
  }

  await addActivity({
    planId,
    activityType: "plan_confirmed",
    title: "予約を確定",
    description: `${venue.name} の予約を確定しました。`,
    actorName: "山田 真由",
    metadata: { venueId, confirmationNumber: input.confirmationNumber },
  });

  return getPlanDetail(planId);
}

export async function shareFinal(planId: string, input?: { baseUrl?: string; message?: string }) {
  const provider = getDataProvider();
  const snapshotResult = await provider.getSnapshot();
  const plan = assertPlan(snapshotResult.data, planId);
  const token = plan.final_share_token ?? createId().slice(0, 12);
  const finalShareUrl = makeShareUrl(input?.baseUrl, "/final", token);

  await provider.updateRow("plans", planId, {
    final_share_token: token,
    final_share_url: finalShareUrl,
    updated_at: nowIso(),
    last_activity_at: nowIso(),
  });

  await addActivity({
    planId,
    activityType: "plan_confirmed",
    title: "最終案内リンクを更新",
    description: input?.message ?? "参加者向けの最終案内リンクを更新しました。",
    actorName: "山田 真由",
    metadata: { finalShareUrl },
  });

  return {
    data: {
      finalShareUrl,
      message:
        input?.message ??
        "会場・時間・支払い案内をまとめた最終共有リンクを用意しました。",
    },
    mode: snapshotResult.mode,
  };
}

export async function getPaymentLink(planId: string) {
  const snapshotResult = await getSnapshot();
  const plan = assertPlan(snapshotResult.data, planId);

  return {
    data: {
      paymentLinkUrl: plan.payment_link_url,
    },
    mode: snapshotResult.mode,
  };
}

export async function createPaymentLink(
  planId: string,
  input?: { paymentLinkUrl?: string; baseUrl?: string },
) {
  const provider = getDataProvider();
  const snapshotResult = await provider.getSnapshot();
  const plan = assertPlan(snapshotResult.data, planId);
  const paymentLinkUrl =
    input?.paymentLinkUrl ??
    plan.payment_link_url ??
    makeShareUrl(input?.baseUrl, "/pay", createId().slice(0, 12));

  await provider.updateRow("plans", planId, {
    payment_link_url: paymentLinkUrl,
    updated_at: nowIso(),
    last_activity_at: nowIso(),
  });

  await addActivity({
    planId,
    activityType: "reservation_progress",
    title: "支払いリンクを更新",
    description: "参加費回収用のリンクを保存しました。",
    actorName: "山田 真由",
    metadata: { paymentLinkUrl },
  });

  return {
    data: {
      paymentLinkUrl,
    },
    mode: snapshotResult.mode,
  };
}

export async function listMemories(planId: string) {
  const snapshotResult = await getSnapshot();
  assertPlan(snapshotResult.data, planId);
  const memories = getMemories(snapshotResult.data, planId);

  return paginate(memories, 1, memories.length || DEFAULT_PAGE_SIZE, snapshotResult.mode, {
    planId,
  }, {
    field: "createdAt",
    order: "desc",
  });
}

export async function createMemory(
  planId: string,
  input: {
    title: string;
    summary: string;
    photoUrl?: string;
    spendTotalJpy?: number;
    attendeeCount?: number;
  },
) {
  const provider = getDataProvider();
  const snapshotResult = await provider.getSnapshot();
  assertPlan(snapshotResult.data, planId);

  const inserted = await provider.insertRow("plan_memories", {
    id: createId(),
    plan_id: planId,
    title: input.title,
    summary: input.summary,
    photo_url: input.photoUrl ?? null,
    spend_total_jpy: input.spendTotalJpy ?? null,
    attendee_count: input.attendeeCount ?? null,
    created_at: nowIso(),
    updated_at: nowIso(),
  });

  await addActivity({
    planId,
    activityType: "memory_saved",
    title: "開催メモを追加",
    description: `${input.title} を保存しました。`,
    actorName: "山田 真由",
    metadata: { attendeeCount: input.attendeeCount },
  });

  return inserted;
}

export async function reuseTemplate(
  planId: string,
  input?: { title?: string; responseDeadlineAt?: string },
) {
  const provider = getDataProvider();
  const snapshotResult = await provider.getSnapshot();
  const original = assertPlan(snapshotResult.data, planId);
  const copiedPlan = await createPlan({
    title: input?.title ?? `${original.title} テンプレート複製`,
    description: original.description,
    meetupTheme: original.meetup_theme,
    area: original.area,
    neighborhood: original.neighborhood,
    budgetPerPersonJpy: original.budget_per_person_jpy,
    targetGuestCount: original.target_guest_count,
    currentGuestCount: 0,
    responseDeadlineAt:
      input?.responseDeadlineAt ??
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    visibility: original.visibility,
    templateLabel: original.template_label ?? "再利用テンプレート",
    status: "draft",
  });

  const newPlanId = copiedPlan.data.id;
  const originalCandidates = getCandidateDates(snapshotResult.data, planId);

  await Promise.all(
    originalCandidates.map((candidateDate, index) =>
      provider.insertRow("plan_candidate_dates", {
        id: createId(),
        plan_id: newPlanId,
        label: candidateDate.label,
        start_at: new Date(
          Date.now() + (index + 10) * 24 * 60 * 60 * 1000,
        ).toISOString(),
        end_at: new Date(
          Date.now() + (index + 10) * 24 * 60 * 60 * 1000 + 2.5 * 60 * 60 * 1000,
        ).toISOString(),
        response_deadline_at: new Date(
          Date.now() + (index + 7) * 24 * 60 * 60 * 1000,
        ).toISOString(),
        timezone: candidateDate.timezone,
        is_locked: false,
        created_at: nowIso(),
        updated_at: nowIso(),
      }),
    ),
  );

  await addActivity({
    planId: newPlanId,
    activityType: "plan_created",
    title: "テンプレートから複製",
    description: `${original.title} をもとに新しいプランを作成しました。`,
    actorName: "山田 真由",
    metadata: { sourcePlanId: planId },
  });

  return getPlanDetail(newPlanId);
}

export async function getSettings() {
  const snapshotResult = await getSnapshot();
  const settings = snapshotResult.data.settings.find(
    (row) => row.id === PRIMARY_SETTINGS_ID,
  );

  if (!settings) {
    throw new AppError(404, "設定情報が見つかりません。", "settings_not_found");
  }

  return {
    data: settings,
    mode: snapshotResult.mode,
  };
}

export async function patchSettings(input: {
  defaultGuestSize?: number;
  defaultBudgetJpy?: number;
  preferredAreas?: string[];
  defaultReminderHours?: number[];
  notificationsEmail?: boolean;
  notificationsLine?: boolean;
  timezone?: string;
}) {
  const provider = getDataProvider();
  const updateResult = await provider.updateRow("user_settings", PRIMARY_SETTINGS_ID, {
    default_guest_size: input.defaultGuestSize,
    default_budget_jpy: input.defaultBudgetJpy,
    preferred_areas: input.preferredAreas,
    default_reminder_hours: input.defaultReminderHours,
    notifications_email: input.notificationsEmail,
    notifications_line: input.notificationsLine,
    timezone: input.timezone,
    updated_at: nowIso(),
  });

  if (!updateResult.data) {
    const inserted = await provider.insertRow("user_settings", {
      id: PRIMARY_SETTINGS_ID,
      profile_id: PRIMARY_PROFILE_ID,
      default_guest_size: input.defaultGuestSize ?? 8,
      default_budget_jpy: input.defaultBudgetJpy ?? 6500,
      preferred_areas: input.preferredAreas ?? ["渋谷", "恵比寿"],
      default_reminder_hours: input.defaultReminderHours ?? [72, 24],
      notifications_email: input.notificationsEmail ?? true,
      notifications_line: input.notificationsLine ?? true,
      timezone: input.timezone ?? "Asia/Tokyo",
      created_at: nowIso(),
      updated_at: nowIso(),
    });

    await addActivity({
      activityType: "settings_updated",
      title: "設定を作成",
      description: "主催者設定を新規作成しました。",
      actorName: "山田 真由",
    });

    return inserted;
  }

  await addActivity({
    activityType: "settings_updated",
    title: "設定を更新",
    description: "主催者設定を更新しました。",
    actorName: "山田 真由",
    metadata: input,
  });

  return updateResult;
}

export async function getProfile() {
  const snapshotResult = await getSnapshot();
  const profile = snapshotResult.data.profiles.find((row) => row.id === PRIMARY_PROFILE_ID);

  if (!profile) {
    throw new AppError(404, "プロフィールが見つかりません。", "profile_not_found");
  }

  return {
    data: profile,
    mode: snapshotResult.mode,
  };
}

export async function patchProfile(input: {
  displayName?: string;
  email?: string;
  teamName?: string;
  roleTitle?: string;
  homeArea?: string;
  preferredStation?: string;
  bio?: string;
  avatarUrl?: string | null;
}) {
  const provider = getDataProvider();
  const updateResult = await provider.updateRow("profiles", PRIMARY_PROFILE_ID, {
    display_name: input.displayName,
    email: input.email,
    team_name: input.teamName,
    role_title: input.roleTitle,
    home_area: input.homeArea,
    preferred_station: input.preferredStation,
    bio: input.bio,
    avatar_url: input.avatarUrl,
    updated_at: nowIso(),
  });

  if (!updateResult.data) {
    const inserted = await provider.insertRow("profiles", {
      id: PRIMARY_PROFILE_ID,
      display_name: input.displayName ?? "山田 真由",
      email: input.email ?? "mayu.yamada@digipals.jp",
      team_name: input.teamName ?? "Digipals Japan",
      role_title: input.roleTitle ?? "Meetup Program Manager",
      home_area: input.homeArea ?? "渋谷区",
      preferred_station: input.preferredStation ?? "渋谷駅",
      bio:
        input.bio ??
        "東京エリアの少人数ミートアップを企画し、日程調整から会場選定までを一貫して担当しています。",
      avatar_url: input.avatarUrl ?? null,
      created_at: nowIso(),
      updated_at: nowIso(),
    });

    await addActivity({
      activityType: "profile_updated",
      title: "プロフィールを作成",
      description: "主催者プロフィールを新規作成しました。",
      actorName: "山田 真由",
    });

    return inserted;
  }

  await addActivity({
    activityType: "profile_updated",
    title: "プロフィールを更新",
    description: "主催者プロフィールを更新しました。",
    actorName: updateResult.data.display_name,
    metadata: input,
  });

  return updateResult;
}

export async function trackAnalyticsEvent(input: {
  eventName: string;
  planId?: string;
  actorName?: string;
  source: string;
  payload?: Record<string, unknown>;
}) {
  const provider = getDataProvider();
  const inserted = await provider.insertRow("analytics_events", {
    id: createId(),
    event_name: input.eventName,
    plan_id: input.planId ?? null,
    actor_name: input.actorName ?? null,
    source: input.source,
    payload: toJsonObject(input.payload) ?? {},
    created_at: nowIso(),
  });

  await addActivity({
    planId: input.planId,
    activityType: "analytics_event",
    title: "分析イベントを記録",
    description: `${input.eventName} を記録しました。`,
    actorName: input.actorName ?? "system",
    metadata: input.payload,
  });

  return inserted;
}
