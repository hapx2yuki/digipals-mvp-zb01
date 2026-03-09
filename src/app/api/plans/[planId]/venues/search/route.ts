import { type NextRequest } from "next/server";

import { planIdParamsSchema } from "@/app/api/_helpers";
import {
  handleRouteError,
  parseParams,
  parseSearchParams,
  successList,
} from "@/lib/data/http";
import { searchPlanVenues } from "@/lib/data/service";
import { venueSearchQuerySchema } from "@/lib/schemas/venues";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ planId: string }> },
) {
  try {
    const params = parseParams(await context.params, planIdParamsSchema);
    const query = parseSearchParams(request, venueSearchQuerySchema);
    const result = await searchPlanVenues(params.planId, query);
    return successList(result.items, result.meta);
  } catch (error) {
    return handleRouteError(error);
  }
}
