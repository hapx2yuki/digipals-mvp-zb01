import { planIdParamsSchema } from "@/app/api/_helpers";
import {
  handleRouteError,
  parseOptionalJsonBody,
  parseParams,
  success,
} from "@/lib/data/http";
import { getShareLink } from "@/lib/data/service";
import { shareLinkSchema } from "@/lib/schemas/plans";

export async function GET(
  _request: Request,
  context: { params: Promise<{ planId: string }> },
) {
  try {
    const params = parseParams(await context.params, planIdParamsSchema);
    const result = await getShareLink(params.planId);
    return success(result.data);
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
    const payload = await parseOptionalJsonBody(request, shareLinkSchema);
    const result = await getShareLink(params.planId, payload);
    return success(result.data);
  } catch (error) {
    return handleRouteError(error);
  }
}
