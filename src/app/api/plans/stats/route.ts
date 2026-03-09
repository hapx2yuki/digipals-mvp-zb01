import { handleRouteError, success } from "@/lib/data/http";
import { getPlanStats } from "@/lib/data/service";

export async function GET() {
  try {
    const result = await getPlanStats();
    return success(result.data);
  } catch (error) {
    return handleRouteError(error);
  }
}
