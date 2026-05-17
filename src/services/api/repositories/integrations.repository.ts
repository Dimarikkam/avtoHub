import type { SupabaseClient } from "@supabase/supabase-js";
import type { IntegrationRecord, IntegrationType } from "@/integrations/types";
import { encryptSecret } from "@/integrations/security/encryption";
import { NotFoundError } from "../core/errors";

export interface CreateIntegrationInput {
  company_id: string;
  type: IntegrationType;
  name?: string;
  api_url?: string;
  login?: string;
  password?: string;
  token?: string;
  config?: Record<string, unknown>;
  sync_interval_minutes?: number;
}

export interface IntegrationsRepository {
  findByCompany(companyId: string): Promise<IntegrationRecord[]>;
  findById(id: string): Promise<IntegrationRecord | null>;
  create(input: CreateIntegrationInput): Promise<IntegrationRecord>;
  update(id: string, patch: Partial<CreateIntegrationInput>): Promise<IntegrationRecord>;
  getDashboardStats(companyId: string): Promise<CompanyDashboardStats>;
}

export interface CompanyDashboardStats {
  integrations_count: number;
  products_count: number;
  last_sync_at: string | null;
  sync_status: string;
  recent_errors: Array<{ message: string; created_at: string }>;
  recent_jobs: Array<{
    id: string;
    status: string;
    job_type: string;
    items_processed: number;
    created_at: string;
  }>;
}

export class SupabaseIntegrationsRepository implements IntegrationsRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findByCompany(companyId: string): Promise<IntegrationRecord[]> {
    const { data, error } = await this.db
      .from("integrations")
      .select(
        "id, company_id, type, name, api_url, login, config, sync_status, sync_interval_minutes, rate_limit_per_minute, last_sync_at, last_full_sync_at, last_error, is_enabled, created_at, updated_at"
      )
      .eq("company_id", companyId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []) as IntegrationRecord[];
  }

  async findById(id: string): Promise<IntegrationRecord | null> {
    const { data, error } = await this.db
      .from("integrations")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data as IntegrationRecord | null;
  }

  async create(input: CreateIntegrationInput): Promise<IntegrationRecord> {
    const row = {
      company_id: input.company_id,
      type: input.type,
      name: input.name ?? "1С интеграция",
      api_url: input.api_url ?? null,
      login: input.login ?? null,
      password_encrypted: input.password ? encryptSecret(input.password) : null,
      token_encrypted: input.token ? encryptSecret(input.token) : null,
      config: input.config ?? {},
      sync_interval_minutes: input.sync_interval_minutes ?? 5,
    };

    const { data, error } = await this.db.from("integrations").insert(row).select("*").single();
    if (error) throw error;
    return data as IntegrationRecord;
  }

  async update(id: string, patch: Partial<CreateIntegrationInput>): Promise<IntegrationRecord> {
    const row: Record<string, unknown> = {};
    if (patch.name != null) row.name = patch.name;
    if (patch.api_url != null) row.api_url = patch.api_url;
    if (patch.login != null) row.login = patch.login;
    if (patch.password) row.password_encrypted = encryptSecret(patch.password);
    if (patch.token) row.token_encrypted = encryptSecret(patch.token);
    if (patch.config != null) row.config = patch.config;
    if (patch.sync_interval_minutes != null) row.sync_interval_minutes = patch.sync_interval_minutes;

    const { data, error } = await this.db
      .from("integrations")
      .update(row)
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw error;
    if (!data) throw new NotFoundError("Integration");
    return data as IntegrationRecord;
  }

  async getDashboardStats(companyId: string): Promise<CompanyDashboardStats> {
    const [integrations, products, logs, jobs] = await Promise.all([
      this.db.from("integrations").select("sync_status, last_sync_at").eq("company_id", companyId),
      this.db
        .from("synced_products")
        .select("id", { count: "exact", head: true })
        .eq("company_id", companyId)
        .eq("is_active", true),
      this.db
        .from("sync_logs")
        .select("message, created_at")
        .eq("company_id", companyId)
        .eq("level", "error")
        .order("created_at", { ascending: false })
        .limit(5),
      this.db
        .from("sync_jobs")
        .select("id, status, job_type, items_processed, created_at")
        .eq("company_id", companyId)
        .order("created_at", { ascending: false })
        .limit(10),
    ]);

    const integrationRows = integrations.data ?? [];
    const lastSync = integrationRows
      .map((i) => i.last_sync_at)
      .filter(Boolean)
      .sort()
      .pop();

    const hasError = integrationRows.some((i) => i.sync_status === "error");
    const isSyncing = integrationRows.some((i) => i.sync_status === "syncing");

    return {
      integrations_count: integrationRows.length,
      products_count: products.count ?? 0,
      last_sync_at: lastSync ?? null,
      sync_status: isSyncing ? "syncing" : hasError ? "error" : "idle",
      recent_errors: (logs.data ?? []) as CompanyDashboardStats["recent_errors"],
      recent_jobs: (jobs.data ?? []) as CompanyDashboardStats["recent_jobs"],
    };
  }
}

export function createIntegrationsRepository(db: SupabaseClient): IntegrationsRepository {
  return new SupabaseIntegrationsRepository(db);
}
