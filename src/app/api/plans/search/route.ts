import { type NextRequest } from "next/server";

import { handleRouteError, parseSearchParams, successList } from "@/lib/data/http";
import { searchPlans } from "@/lib/data/service";
import { planSearchQuerySchema } from "@/lib/schemas/plans";

export async function GET(request: NextRequest) {
  try {
    const query = parseSearchParams(request, planSearchQuerySchema);
    const result = await searchPlans(query);
    return successList(result.items, result.meta);
  } catch (error) {
    return handleRouteError(error);
  }
}
