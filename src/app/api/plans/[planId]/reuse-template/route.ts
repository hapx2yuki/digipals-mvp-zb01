import { planIdParamsSchema } from "@/app/api/_helpers";
import {
  handleRouteError,
  parseOptionalJsonBody,
  parseParams,
  success,
} from "@/lib/data/http";
import { reuseTemplate } from "@/lib/data/service";
import { reuseTemplateSchema } from "@/lib/schemas/plans";

export async function POST(
  request: Request,
  context: { params: Promise<{ planId: string }> },
) {
  try {
    const params = parseParams(await context.params, planIdParamsSchema);
    const payload = await parseOptionalJsonBody(request, reuseTemplateSchema);
    const result = await reuseTemplate(params.planId, payload);
    return success(result.data, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
