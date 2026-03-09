import { planIdParamsSchema } from "@/app/api/_helpers";
import {
  handleRouteError,
  parseOptionalJsonBody,
  parseParams,
  success,
} from "@/lib/data/http";
import { getPlanDetail, shareFinal } from "@/lib/data/service";
import { shareFinalSchema } from "@/lib/schemas/plans";

export async function GET(
  _request: Request,
  context: { params: Promise<{ planId: string }> },
) {
  try {
    const params = parseParams(await context.params, planIdParamsSchema);
    const result = await getPlanDetail(params.planId);
    return success({
      finalShareUrl: result.data.finalShareUrl,
    });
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
    const payload = await parseOptionalJsonBody(request, shareFinalSchema);
    const result = await shareFinal(params.planId, payload);
    return success(result.data);
  } catch (error) {
    return handleRouteError(error);
  }
}
