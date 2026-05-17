import { z } from "zod";
import { integrationsApiService } from "@/services/api/integrations.service";
import { jsonSuccess, handleApiError } from "@/services/api/core/response";
import { requireAuth } from "@/services/api/core/auth";

const createSchema = z.object({
  company_id: z.string().uuid(),
  type: z.enum(["rest_api", "commerce_ml", "xml_export", "csv_import", "webhook"]),
  name: z.string().optional(),
  api_url: z.string().url().optional(),
  login: z.string().optional(),
  password: z.string().optional(),
  token: z.string().optional(),
  config: z.record(z.unknown()).optional(),
  sync_interval_minutes: z.number().min(1).max(1440).optional(),
});

export async function GET(request: Request) {
  try {
    const { authUser } = await requireAuth(request);
    const companyId = new URL(request.url).searchParams.get("company_id");
    if (!companyId) {
      return handleApiError(new Error("company_id is required"));
    }
    const data = await integrationsApiService.listByCompany(companyId, authUser.id);
    return jsonSuccess(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const { authUser } = await requireAuth(request);
    const body = createSchema.parse(await request.json());
    const data = await integrationsApiService.create(body, authUser.id);
    return jsonSuccess(data, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
