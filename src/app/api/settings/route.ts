import { handleRouteError, parseJsonBody, success } from "@/lib/data/http";
import { getSettings, patchSettings } from "@/lib/data/service";
import { settingsPatchSchema } from "@/lib/schemas/settings";

export async function GET() {
  try {
    const result = await getSettings();
    return success(result.data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const payload = await parseJsonBody(request, settingsPatchSchema);
    const result = await patchSettings(payload);
    return success(result.data);
  } catch (error) {
    return handleRouteError(error);
  }
}
