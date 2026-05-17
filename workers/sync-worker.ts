/**
 * AutoHub 1C Sync Worker
 * Run: npm run worker:sync
 * Requires: REDIS_URL, SUPABASE_SERVICE_ROLE_KEY
 */
import { Worker } from "bullmq";
import { SYNC_QUEUE_NAME, type SyncJobPayload } from "../src/integrations/queue/jobs";
import { processSyncJob } from "../src/integrations/queue/processor";

const connection = { url: process.env.REDIS_URL ?? "redis://localhost:6379" };

const worker = new Worker<SyncJobPayload>(
  SYNC_QUEUE_NAME,
  async (job) => {
    console.log(`[worker] Processing sync job ${job.data.jobId}`);
    await processSyncJob(job.data.jobId);
  },
  {
    connection,
    concurrency: Number(process.env.SYNC_WORKER_CONCURRENCY ?? 5),
  }
);

worker.on("completed", (job) => {
  console.log(`[worker] Completed ${job.id}`);
});

worker.on("failed", (job, err) => {
  console.error(`[worker] Failed ${job?.id}`, err);
});

console.log("[worker] AutoHub 1C sync worker started");
