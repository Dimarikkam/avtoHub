import type { SyncJobType } from "@/integrations/types";

export const SYNC_QUEUE_NAME = "autohub:sync";

export interface SyncJobPayload {
  jobId: string;
}

let bullQueue: import("bullmq").Queue<SyncJobPayload> | null = null;

async function getQueue(): Promise<import("bullmq").Queue<SyncJobPayload> | null> {
  if (!process.env.REDIS_URL) return null;
  if (bullQueue) return bullQueue;

  const { Queue } = await import("bullmq");
  const connection = { url: process.env.REDIS_URL };
  bullQueue = new Queue<SyncJobPayload>(SYNC_QUEUE_NAME, { connection });
  return bullQueue;
}

const inProcessQueue: string[] = [];
let processing = false;

export async function addSyncJob(jobId: string): Promise<void> {
  const queue = await getQueue();
  if (queue) {
    await queue.add(
      "sync",
      { jobId },
      {
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
        removeOnComplete: 100,
        removeOnFail: 500,
      }
    );
    return;
  }

  inProcessQueue.push(jobId);
  void drainInProcessQueue();
}

async function drainInProcessQueue(): Promise<void> {
  if (processing) return;
  processing = true;

  while (inProcessQueue.length > 0) {
    const jobId = inProcessQueue.shift()!;
    try {
      const { processSyncJob } = await import("./processor");
      await processSyncJob(jobId);
    } catch (error) {
      console.error("[sync-queue] job failed", jobId, error);
    }
  }

  processing = false;
}

export async function schedulePeriodicSyncs(): Promise<number> {
  const { getAdminSupabase } = await import("@/services/supabase/admin");
  const { enqueueSync } = await import("@/integrations/sync/engine");
  const db = getAdminSupabase();

  const { data: integrations } = await db
    .from("integrations")
    .select("id, company_id, sync_interval_minutes, last_sync_at, is_enabled")
    .eq("is_enabled", true);

  if (!integrations?.length) return 0;

  let scheduled = 0;
  const now = Date.now();

  for (const integration of integrations) {
    const last = integration.last_sync_at
      ? new Date(integration.last_sync_at).getTime()
      : 0;
    const intervalMs = (integration.sync_interval_minutes ?? 5) * 60_000;

    if (now - last >= intervalMs) {
      await enqueueSync(db, {
        companyId: integration.company_id,
        integrationId: integration.id,
        jobType: "incremental",
      });
      scheduled += 1;
    }
  }

  return scheduled;
}

export type { SyncJobType };
