import { type NextRequest } from "next/server";

import {
  handleRouteError,
  parseJsonBody,
  parseSearchParams,
  success,
  successList,
} from "@/lib/data/http";
import { createPlan, listPlans } from "@/lib/data/service";
import { createPlanSchema, planListQuerySchema } from "@/lib/schemas/plans";

export async function GET(request: NextRequest) {
  try {
    const query = parseSearchParams(request, planListQuerySchema);
    const result = await listPlans(query);
    return successList(result.items, result.meta);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const payload = await parseJsonBody(request, createPlanSchema);
    const result = await createPlan(payload);
    return success(result.data, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
