import { planIdParamsSchema } from "@/app/api/_helpers";
import {
  handleRouteError,
  parseJsonBody,
  parseParams,
  success,
  successList,
} from "@/lib/data/http";
import { createCandidateDate, listCandidateDates } from "@/lib/data/service";
import { candidateDateCreateSchema } from "@/lib/schemas/plans";

export async function GET(
  _request: Request,
  context: { params: Promise<{ planId: string }> },
) {
  try {
    const params = parseParams(await context.params, planIdParamsSchema);
    const result = await listCandidateDates(params.planId);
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
    const payload = await parseJsonBody(request, candidateDateCreateSchema);
    const result = await createCandidateDate(params.planId, payload);
    return success(result.data, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
