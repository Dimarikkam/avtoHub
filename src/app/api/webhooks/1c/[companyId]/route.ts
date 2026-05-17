import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/services/supabase/admin";
import { enqueueSync } from "@/integrations/sync/engine";
import { hashApiKey } from "@/integrations/security/encryption";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ companyId: string }> }
) {
  const { companyId } = await params;
  const apiKey = request.headers.get("x-api-key");

  if (!apiKey) {
    return NextResponse.json({ error: "Missing API key" }, { status: 401 });
  }

  const db = getAdminSupabase();
  const keyHash = hashApiKey(apiKey);

  const { data: keyRow } = await db
    .from("integration_api_keys")
    .select("id, company_id, is_revoked, expires_at")
    .eq("company_id", companyId)
    .eq("key_hash", keyHash)
    .eq("is_revoked", false)
    .maybeSingle();

  if (!keyRow || keyRow.company_id !== companyId) {
    return NextResponse.json({ error: "Invalid API key" }, { status: 403 });
  }

  if (keyRow.expires_at && new Date(keyRow.expires_at) < new Date()) {
    return NextResponse.json({ error: "API key expired" }, { status: 403 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-signature");
  if (signature && process.env.WEBHOOK_SIGNING_SECRET) {
    const expected = createHash("sha256")
      .update(`${process.env.WEBHOOK_SIGNING_SECRET}${rawBody}`)
      .digest("hex");
    const valid =
      signature.length === expected.length &&
      timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
    if (!valid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
  }

  let payload: { products?: Record<string, unknown>[] };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { data: integration } = await db
    .from("integrations")
    .select("id")
    .eq("company_id", companyId)
    .eq("type", "webhook")
    .eq("is_enabled", true)
    .maybeSingle();

  if (!integration) {
    return NextResponse.json({ error: "Webhook integration not configured" }, { status: 404 });
  }

  await db
    .from("integrations")
    .update({
      config: { webhookPayload: payload },
    })
    .eq("id", integration.id);

  const jobId = await enqueueSync(db, {
    companyId,
    integrationId: integration.id,
    jobType: "partial",
    payload: { source: "webhook" },
  });

  await db
    .from("integration_api_keys")
    .update({ last_used_at: new Date().toISOString() })
    .eq("id", keyRow.id);

  await db.from("audit_logs").insert({
    company_id: companyId,
    action: "webhook_received",
    metadata: { jobId, productsCount: payload.products?.length ?? 0 },
  });

  return NextResponse.json({ accepted: true, jobId }, { status: 202 });
}
