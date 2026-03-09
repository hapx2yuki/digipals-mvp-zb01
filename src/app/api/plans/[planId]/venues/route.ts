import { type NextRequest } from "next/server";

import { planIdParamsSchema } from "@/app/api/_helpers";
import {
  handleRouteError,
  parseParams,
  parseSearchParams,
  successList,
} from "@/lib/data/http";
import { listPlanVenues } from "@/lib/data/service";
import { venueListQuerySchema } from "@/lib/schemas/venues";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ planId: string }> },
) {
  try {
    const params = parseParams(await context.params, planIdParamsSchema);
    const query = parseSearchParams(request, venueListQuerySchema);
    const result = await listPlanVenues(params.planId, query);
    return successList(result.items, result.meta);
  } catch (error) {
    return handleRouteError(error);
  }
}
