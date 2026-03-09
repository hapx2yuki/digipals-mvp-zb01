import { planVenueParamsSchema } from "@/app/api/_helpers";
import {
  handleRouteError,
  parseOptionalJsonBody,
  parseParams,
  success,
} from "@/lib/data/http";
import { selectPlanVenue } from "@/lib/data/service";
import { venueSelectSchema } from "@/lib/schemas/venues";

export async function POST(
  request: Request,
  context: { params: Promise<{ planId: string; venueId: string }> },
) {
  try {
    const params = parseParams(await context.params, planVenueParamsSchema);
    const payload = await parseOptionalJsonBody(request, venueSelectSchema);
    const result = await selectPlanVenue(params.planId, params.venueId, payload);
    return success(result.data);
  } catch (error) {
    return handleRouteError(error);
  }
}
