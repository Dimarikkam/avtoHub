import { SyncEngine } from "@/integrations/sync/engine";
import { getAdminSupabase } from "@/services/supabase/admin";

export async function processSyncJob(jobId: string): Promise<void> {
  const db = getAdminSupabase();
  const engine = new SyncEngine(db);
  await engine.runJob(jobId);
}
