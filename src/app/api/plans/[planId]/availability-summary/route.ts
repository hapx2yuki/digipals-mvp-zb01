import { planIdParamsSchema } from "@/app/api/_helpers";
import { handleRouteError, parseParams, success } from "@/lib/data/http";
import { getAvailabilitySummary } from "@/lib/data/service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ planId: string }> },
) {
  try {
    const params = parseParams(await context.params, planIdParamsSchema);
    const result = await getAvailabilitySummary(params.planId);
    return success(result.data);
  } catch (error) {
    return handleRouteError(error);
  }
}
