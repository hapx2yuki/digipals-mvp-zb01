import { planVenueParamsSchema } from "@/app/api/_helpers";
import {
  handleRouteError,
  parseJsonBody,
  parseParams,
  success,
} from "@/lib/data/http";
import { createReserveIntent } from "@/lib/data/service";
import { reserveIntentSchema } from "@/lib/schemas/venues";

export async function POST(
  request: Request,
  context: { params: Promise<{ planId: string; venueId: string }> },
) {
  try {
    const params = parseParams(await context.params, planVenueParamsSchema);
    const payload = await parseJsonBody(request, reserveIntentSchema);
    const result = await createReserveIntent(params.planId, params.venueId, payload);
    return success(result.data, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
