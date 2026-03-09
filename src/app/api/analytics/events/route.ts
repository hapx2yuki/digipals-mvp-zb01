import { handleRouteError, parseJsonBody, success } from "@/lib/data/http";
import { trackAnalyticsEvent } from "@/lib/data/service";
import { analyticsEventCreateSchema } from "@/lib/schemas/analytics";

export async function POST(request: Request) {
  try {
    const payload = await parseJsonBody(request, analyticsEventCreateSchema);
    const result = await trackAnalyticsEvent(payload);
    return success(result.data, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
