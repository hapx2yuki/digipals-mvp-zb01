import { planIdParamsSchema } from "@/app/api/_helpers";
import {
  handleRouteError,
  parseJsonBody,
  parseParams,
  success,
} from "@/lib/data/http";
import { confirmReservation } from "@/lib/data/service";
import { reservationConfirmSchema } from "@/lib/schemas/venues";

export async function POST(
  request: Request,
  context: { params: Promise<{ planId: string }> },
) {
  try {
    const params = parseParams(await context.params, planIdParamsSchema);
    const payload = await parseJsonBody(request, reservationConfirmSchema);
    const result = await confirmReservation(params.planId, payload);
    return success(result.data);
  } catch (error) {
    return handleRouteError(error);
  }
}
