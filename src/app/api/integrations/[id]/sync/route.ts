import { z } from "zod";
import { integrationsApiService } from "@/services/api/integrations.service";
import { jsonSuccess, handleApiError } from "@/services/api/core/response";
import { requireAuth } from "@/services/api/core/auth";

const bodySchema = z.object({
  jobType: z.enum(["full", "incremental", "partial"]).default("incremental"),
  productIds: z.array(z.string()).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { authUser } = await requireAuth(request);
    const { id } = await params;
    const body = bodySchema.parse(await request.json().catch(() => ({})));
    const result = await integrationsApiService.triggerSync(
      id,
      body.jobType,
      authUser.id,
      body.productIds ? { productIds: body.productIds } : undefined
    );
    return jsonSuccess(result, 202);
  } catch (error) {
    return handleApiError(error);
  }
}
