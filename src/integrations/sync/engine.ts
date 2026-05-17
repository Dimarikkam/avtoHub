import type { SupabaseClient } from "@supabase/supabase-js";
import { getAdapter } from "@/integrations/1c/adapters";
import type { AdapterCredentials } from "@/integrations/1c/adapters/base";
import { cacheDel } from "@/integrations/cache/redis-cache";
import { decryptSecret } from "@/integrations/security/encryption";
import { checkRateLimit } from "@/integrations/security/rate-limit";
import { SyncLogger } from "@/integrations/logging/sync-logger";
import { normalizeProduct } from "./normalizer";
import { withRetry } from "./retry";
import type {
  IntegrationRecord,
  SyncContext,
  SyncJobType,
  SyncResult,
} from "@/integrations/types";

export class SyncEngine {
  constructor(private readonly db: SupabaseClient) {}

  async runJob(jobId: string): Promise<SyncResult> {
    const job = await this.getJob(jobId);
    const integration = await this.getIntegration(job.integration_id);

    if (!integration.is_enabled) {
      throw new Error("Integration is disabled");
    }

    const logger = new SyncLogger(this.db, {
      companyId: job.company_id,
      integrationId: integration.id,
      syncJobId: jobId,
    });

    await this.updateJob(jobId, { status: "running", started_at: new Date().toISOString() });
    await this.updateIntegration(integration.id, { sync_status: "syncing", last_error: null });

    const context: SyncContext = {
      companyId: job.company_id,
      integrationId: integration.id,
      jobId,
      jobType: job.job_type as SyncJobType,
      since:
        job.job_type === "incremental"
          ? integration.last_sync_at ?? undefined
          : undefined,
      productIds: (job.payload as { productIds?: string[] })?.productIds,
    };

    const rateKey = `sync:${integration.id}`;
    if (!checkRateLimit(rateKey, integration.rate_limit_per_minute)) {
      throw new Error("Rate limit exceeded for integration");
    }

    const credentials = this.resolveCredentials(integration);
    const adapter = getAdapter(integration.type);

    const result: SyncResult = {
      processed: 0,
      created: 0,
      updated: 0,
      failed: 0,
      errors: [],
    };

    try {
      await logger.info("Sync started", { jobType: context.jobType });

      const fetchResult = await withRetry(
        () => adapter.fetchProducts(integration, credentials, context),
        { maxRetries: integration.config?.maxRetries as number | undefined ?? 3 }
      );

      for (const raw of fetchResult.products) {
        result.processed += 1;
        try {
          const normalized = normalizeProduct(raw);
          const upserted = await this.upsertSyncedProduct(
            integration,
            normalized,
            context.jobType === "full"
          );
          if (upserted.created) result.created += 1;
          else result.updated += 1;

          await this.db.rpc("upsert_product_offer_from_synced", {
            p_synced_id: upserted.id,
          });
        } catch (err) {
          result.failed += 1;
          result.errors.push({
            externalId: raw.external_id,
            message: err instanceof Error ? err.message : "Unknown error",
          });
        }
      }

      const now = new Date().toISOString();
      await this.updateIntegration(integration.id, {
        sync_status: "success",
        last_sync_at: now,
        last_full_sync_at: context.jobType === "full" ? now : integration.last_full_sync_at,
        last_error: result.failed > 0 ? `${result.failed} items failed` : null,
      });

      await this.updateJob(jobId, {
        status: "completed",
        completed_at: now,
        items_processed: result.processed,
        items_created: result.created,
        items_updated: result.updated,
        items_failed: result.failed,
        error_message: result.errors.length ? JSON.stringify(result.errors.slice(0, 10)) : null,
      });

      await cacheDel(`catalog:*`);
      await logger.audit("sync_completed", result as unknown as Record<string, unknown>);
      await logger.info("Sync completed", result as unknown as Record<string, unknown>);

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Sync failed";
      await this.updateIntegration(integration.id, {
        sync_status: "error",
        last_error: message,
      });
      await this.updateJob(jobId, {
        status: "failed",
        completed_at: new Date().toISOString(),
        error_message: message,
        retry_count: job.retry_count + 1,
      });
      await logger.error("Sync failed", { message });
      await logger.audit("sync_failed", { message });
      throw error;
    }
  }

  private resolveCredentials(integration: IntegrationRecord): AdapterCredentials {
    return {
      apiUrl: integration.api_url ?? undefined,
      login: integration.login ?? undefined,
      password: integration.password_encrypted
        ? decryptSecret(integration.password_encrypted)
        : undefined,
      token: integration.token_encrypted
        ? decryptSecret(integration.token_encrypted)
        : undefined,
      config: {
        ...integration.config,
        ...(integration.config as { webhookPayload?: unknown }),
      },
    };
  }

  private async upsertSyncedProduct(
    integration: IntegrationRecord,
    product: ReturnType<typeof normalizeProduct>,
    _isFullSync: boolean
  ): Promise<{ id: string; created: boolean }> {
    const existing = await this.db
      .from("synced_products")
      .select("id, sync_hash")
      .eq("company_id", integration.company_id)
      .eq("external_id", product.external_id)
      .maybeSingle();

    if (existing.data?.sync_hash === product.sync_hash) {
      return { id: existing.data.id, created: false };
    }

    const row = {
      external_id: product.external_id,
      company_id: integration.company_id,
      integration_id: integration.id,
      article: product.article,
      brand: product.brand,
      title: product.title,
      description: product.description,
      images: product.images,
      price: product.price,
      stock: product.stock,
      warehouse: product.warehouse,
      category: product.category,
      oem_number: product.oem_number,
      availability: product.availability,
      delivery_days: product.delivery_days,
      sync_hash: product.sync_hash,
      updated_from_1c_at: product.updated_at ?? new Date().toISOString(),
      is_active: true,
    };

    if (existing.data?.id) {
      await this.db.from("synced_products").update(row).eq("id", existing.data.id);
      return { id: existing.data.id, created: false };
    }

    const inserted = await this.db.from("synced_products").insert(row).select("id").single();
    if (inserted.error) throw inserted.error;
    return { id: inserted.data.id as string, created: true };
  }

  private async getJob(jobId: string) {
    const { data, error } = await this.db.from("sync_jobs").select("*").eq("id", jobId).single();
    if (error || !data) throw new Error(`Sync job not found: ${jobId}`);
    return data;
  }

  private async getIntegration(id: string): Promise<IntegrationRecord> {
    const { data, error } = await this.db.from("integrations").select("*").eq("id", id).single();
    if (error || !data) throw new Error(`Integration not found: ${id}`);
    return data as IntegrationRecord;
  }

  private async updateJob(jobId: string, patch: Record<string, unknown>) {
    await this.db.from("sync_jobs").update(patch).eq("id", jobId);
  }

  private async updateIntegration(id: string, patch: Record<string, unknown>) {
    await this.db.from("integrations").update(patch).eq("id", id);
  }
}

export async function enqueueSync(
  db: SupabaseClient,
  params: {
    companyId: string;
    integrationId: string;
    jobType: SyncJobType;
    payload?: Record<string, unknown>;
  }
): Promise<string> {
  const { data, error } = await db
    .from("sync_jobs")
    .insert({
      company_id: params.companyId,
      integration_id: params.integrationId,
      job_type: params.jobType,
      status: "queued",
      payload: params.payload ?? {},
    })
    .select("id")
    .single();

  if (error || !data) throw error ?? new Error("Failed to create sync job");

  const { addSyncJob } = await import("@/integrations/queue/jobs");
  await addSyncJob(data.id as string);

  await db
    .from("integrations")
    .update({ sync_status: "pending" })
    .eq("id", params.integrationId);

  return data.id as string;
}
