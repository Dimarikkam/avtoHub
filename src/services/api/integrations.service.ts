import { enqueueSync } from "@/integrations/sync/engine";
import { getAdminSupabase } from "@/services/supabase/admin";
import {
  createIntegrationsRepository,
  type CreateIntegrationInput,
} from "./repositories/integrations.repository";
import type { SyncJobType } from "@/integrations/types";
import { NotFoundError, ForbiddenError } from "./core/errors";

export const integrationsApiService = {
  async listByCompany(companyId: string, userId: string) {
    await assertCompanyOwner(companyId, userId);
    const db = getAdminSupabase();
    return createIntegrationsRepository(db).findByCompany(companyId);
  },

  async create(input: CreateIntegrationInput, userId: string) {
    await assertCompanyOwner(input.company_id, userId);
    const db = getAdminSupabase();
    return createIntegrationsRepository(db).create(input);
  },

  async triggerSync(
    integrationId: string,
    jobType: SyncJobType,
    userId: string,
    payload?: Record<string, unknown>
  ) {
    const db = getAdminSupabase();
    const repo = createIntegrationsRepository(db);
    const integration = await repo.findById(integrationId);
    if (!integration) throw new NotFoundError("Integration");
    await assertCompanyOwner(integration.company_id, userId);
    const jobId = await enqueueSync(db, {
      companyId: integration.company_id,
      integrationId,
      jobType,
      payload,
    });
    return { jobId };
  },

  async getDashboard(companyId: string, userId: string) {
    await assertCompanyOwner(companyId, userId);
    const db = getAdminSupabase();
    return createIntegrationsRepository(db).getDashboardStats(companyId);
  },
};

async function assertCompanyOwner(companyId: string, userId: string) {
  const db = getAdminSupabase();
  const { data } = await db
    .from("companies")
    .select("owner_id")
    .eq("id", companyId)
    .single();

  if (!data || data.owner_id !== userId) {
    throw new ForbiddenError("Not a company owner");
  }
}
