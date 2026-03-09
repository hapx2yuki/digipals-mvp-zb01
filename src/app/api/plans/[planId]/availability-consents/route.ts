import { planIdParamsSchema } from "@/app/api/_helpers";
import {
  handleRouteError,
  parseJsonBody,
  parseParams,
  success,
  successList,
} from "@/lib/data/http";
import {
  createAvailabilityConsent,
  listAvailabilityConsents,
} from "@/lib/data/service";
import { availabilityConsentCreateSchema } from "@/lib/schemas/plans";

export async function GET(
  _request: Request,
  context: { params: Promise<{ planId: string }> },
) {
  try {
    const params = parseParams(await context.params, planIdParamsSchema);
    const result = await listAvailabilityConsents(params.planId);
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
    const payload = await parseJsonBody(request, availabilityConsentCreateSchema);
    const result = await createAvailabilityConsent(params.planId, payload);
    return success(result.data, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
