import { planIdParamsSchema } from "@/app/api/_helpers";
import {
  handleRouteError,
  parseJsonBody,
  parseParams,
  success,
  successList,
} from "@/lib/data/http";
import { createMemory, listMemories } from "@/lib/data/service";
import { memoryCreateSchema } from "@/lib/schemas/plans";

export async function GET(
  _request: Request,
  context: { params: Promise<{ planId: string }> },
) {
  try {
    const params = parseParams(await context.params, planIdParamsSchema);
    const result = await listMemories(params.planId);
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
    const payload = await parseJsonBody(request, memoryCreateSchema);
    const result = await createMemory(params.planId, payload);
    return success(result.data, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
