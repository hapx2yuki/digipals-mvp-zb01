import { planIdParamsSchema } from "@/app/api/_helpers";
import {
  handleRouteError,
  parseJsonBody,
  parseParams,
  success,
} from "@/lib/data/http";
import { deletePlan, getPlanDetail, patchPlan } from "@/lib/data/service";
import { patchPlanSchema } from "@/lib/schemas/plans";

export async function GET(
  _request: Request,
  context: { params: Promise<{ planId: string }> },
) {
  try {
    const params = parseParams(await context.params, planIdParamsSchema);
    const result = await getPlanDetail(params.planId);
    return success(result.data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ planId: string }> },
) {
  try {
    const params = parseParams(await context.params, planIdParamsSchema);
    const payload = await parseJsonBody(request, patchPlanSchema);
    const result = await patchPlan(params.planId, payload);
    return success(result.data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ planId: string }> },
) {
  try {
    const params = parseParams(await context.params, planIdParamsSchema);
    const result = await deletePlan(params.planId);
    return success(result.data);
  } catch (error) {
    return handleRouteError(error);
  }
}
