import { NextResponse } from "next/server";
import { schedulePeriodicSyncs } from "@/integrations/queue/jobs";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const scheduled = await schedulePeriodicSyncs();
    return NextResponse.json({ ok: true, scheduled });
  } catch (error) {
    console.error("[cron/sync]", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Cron failed" },
      { status: 500 }
    );
  }
}
