import { planIdParamsSchema } from "@/app/api/_helpers";
import {
  handleRouteError,
  parseJsonBody,
  parseParams,
  success,
  successList,
} from "@/lib/data/http";
import {
  createAvailabilityResponses,
  listAvailabilityResponses,
} from "@/lib/data/service";
import { availabilityResponsesCreateSchema } from "@/lib/schemas/plans";

export async function GET(
  _request: Request,
  context: { params: Promise<{ planId: string }> },
) {
  try {
    const params = parseParams(await context.params, planIdParamsSchema);
    const result = await listAvailabilityResponses(params.planId);
    return successList(result.items, result.meta);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ planId: string }> },
) {
  try {
    const params = parseParams(await context.params, planIdParamsSchema);
    const payload = await parseJsonBody(request, availabilityResponsesCreateSchema);
    const result = await createAvailabilityResponses(params.planId, payload);
    return success(result.data);
  } catch (error) {
    return handleRouteError(error);
  }
}
