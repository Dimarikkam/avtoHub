import { integrationsApiService } from "@/services/api/integrations.service";
import { jsonSuccess, handleApiError } from "@/services/api/core/response";
import { requireAuth } from "@/services/api/core/auth";

export async function GET(request: Request) {
  try {
    const { authUser } = await requireAuth(request);
    const companyId = new URL(request.url).searchParams.get("company_id");
    if (!companyId) {
      return handleApiError(new Error("company_id is required"));
    }
    const stats = await integrationsApiService.getDashboard(companyId, authUser.id);
    return jsonSuccess(stats);
  } catch (error) {
    return handleApiError(error);
  }
}
