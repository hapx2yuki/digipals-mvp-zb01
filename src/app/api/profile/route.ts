import { handleRouteError, parseJsonBody, success } from "@/lib/data/http";
import { getProfile, patchProfile } from "@/lib/data/service";
import { profilePatchSchema } from "@/lib/schemas/profile";

export async function GET() {
  try {
    const result = await getProfile();
    return success(result.data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const payload = await parseJsonBody(request, profilePatchSchema);
    const result = await patchProfile(payload);
    return success(result.data);
  } catch (error) {
    return handleRouteError(error);
  }
}
