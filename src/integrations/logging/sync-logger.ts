import type { SupabaseClient } from "@supabase/supabase-js";

export type LogLevel = "debug" | "info" | "warn" | "error";

export class SyncLogger {
  constructor(
    private readonly db: SupabaseClient,
    private readonly ctx: {
      companyId?: string;
      integrationId?: string;
      syncJobId?: string;
    } = {}
  ) {}

  async log(level: LogLevel, message: string, metadata: Record<string, unknown> = {}) {
    const line = `[${level.toUpperCase()}] ${message}`;
    if (level === "error") console.error(line, metadata);
    else if (level === "warn") console.warn(line, metadata);
    else console.log(line, metadata);

    await this.db.from("sync_logs").insert({
      company_id: this.ctx.companyId ?? null,
      integration_id: this.ctx.integrationId ?? null,
      sync_job_id: this.ctx.syncJobId ?? null,
      level,
      message,
      metadata,
    });
  }

  debug(message: string, metadata?: Record<string, unknown>) {
    return this.log("debug", message, metadata);
  }

  info(message: string, metadata?: Record<string, unknown>) {
    return this.log("info", message, metadata);
  }

  warn(message: string, metadata?: Record<string, unknown>) {
    return this.log("warn", message, metadata);
  }

  error(message: string, metadata?: Record<string, unknown>) {
    return this.log("error", message, metadata);
  }

  async audit(
    action:
      | "sync_started"
      | "sync_completed"
      | "sync_failed"
      | "integration_created"
      | "integration_updated"
      | "webhook_received"
      | "product_upserted",
    metadata: Record<string, unknown> = {},
    userId?: string
  ) {
    await this.db.from("audit_logs").insert({
      company_id: this.ctx.companyId ?? null,
      user_id: userId ?? null,
      action,
      metadata,
    });
  }
}
