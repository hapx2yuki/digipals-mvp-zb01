import { handleRouteError, success } from "@/lib/data/http";
import { getDashboardSummary } from "@/lib/data/service";

export async function GET() {
  try {
    const result = await getDashboardSummary();
    return success(result.data);
  } catch (error) {
    return handleRouteError(error);
  }
}
