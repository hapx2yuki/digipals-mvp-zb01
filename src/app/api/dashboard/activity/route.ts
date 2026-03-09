import { type NextRequest } from "next/server";

import { handleRouteError, parseSearchParams, successList } from "@/lib/data/http";
import { getDashboardActivity } from "@/lib/data/service";
import { paginationQuerySchema } from "@/lib/schemas/common";

export async function GET(request: NextRequest) {
  try {
    const query = parseSearchParams(request, paginationQuerySchema);
    const result = await getDashboardActivity(query.page, query.pageSize);
    return successList(result.items, result.meta);
  } catch (error) {
    return handleRouteError(error);
  }
}
