"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Package,
  RefreshCw,
  Settings,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";

interface DashboardStats {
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

interface IntegrationDashboardProps {
  companyId: string;
}

export function IntegrationDashboard({ companyId }: IntegrationDashboardProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [integrationId, setIntegrationId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [dashRes, intRes] = await Promise.all([
      fetch(`/api/company/dashboard?company_id=${companyId}`, {
        headers: { "x-demo-user": "1" },
      }),
      fetch(`/api/integrations?company_id=${companyId}`, {
        headers: { "x-demo-user": "1" },
      }),
    ]);
    const dash = await dashRes.json();
    const ints = await intRes.json();
    if (dash.success) setStats(dash.data);
    if (ints.success && ints.data?.[0]) setIntegrationId(ints.data[0].id);
  }, [companyId]);

  useEffect(() => {
    void load();
  }, [load]);

  const triggerSync = async (jobType: "full" | "incremental") => {
    if (!integrationId) return;
    setSyncing(true);
    try {
      await fetch(`/api/integrations/${integrationId}/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-demo-user": "1" },
        body: JSON.stringify({ jobType }),
      });
      await load();
    } finally {
      setSyncing(false);
    }
  };

  if (!stats) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const statusColor =
    stats.sync_status === "error"
      ? "destructive"
      : stats.sync_status === "syncing"
        ? "warning"
        : "success";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Интеграция 1С</h2>
        <Badge variant={statusColor as "success"}>{stats.sync_status}</Badge>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <Package className="mb-2 h-5 w-5 text-primary" />
          <p className="text-2xl font-bold">{stats.products_count}</p>
          <p className="text-xs text-muted-foreground">Товаров в каталоге</p>
        </Card>
        <Card className="p-4">
          <Settings className="mb-2 h-5 w-5 text-primary" />
          <p className="text-2xl font-bold">{stats.integrations_count}</p>
          <p className="text-xs text-muted-foreground">Подключений 1С</p>
        </Card>
      </div>

      <Card className="p-4">
        <p className="text-sm text-muted-foreground">Последняя синхронизация</p>
        <p className="font-semibold">
          {stats.last_sync_at
            ? formatDistanceToNow(new Date(stats.last_sync_at), {
                addSuffix: true,
                locale: ru,
              })
            : "Ещё не выполнялась"}
        </p>
        <div className="mt-3 flex gap-2">
          <Button size="sm" disabled={syncing || !integrationId} onClick={() => triggerSync("incremental")}>
            {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Синхронизировать
          </Button>
          <Button size="sm" variant="outline" disabled={syncing || !integrationId} onClick={() => triggerSync("full")}>
            Полная
          </Button>
        </div>
      </Card>

      {stats.recent_errors.length > 0 && (
        <Card className="border-red-200 bg-red-50 p-4">
          <p className="mb-2 flex items-center gap-2 font-semibold text-red-700">
            <AlertCircle className="h-4 w-4" />
            Ошибки
          </p>
          <ul className="space-y-1 text-sm text-red-600">
            {stats.recent_errors.map((e, i) => (
              <li key={i}>{e.message}</li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="p-4">
        <p className="mb-3 font-semibold">История синхронизаций</p>
        <ul className="space-y-2">
          {stats.recent_jobs.map((job) => (
            <li key={job.id} className="flex items-center justify-between text-sm">
              <span>
                {job.job_type} · {job.items_processed} поз.
              </span>
              <span className="flex items-center gap-1 text-muted-foreground">
                {job.status === "completed" ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5" />
                )}
                {job.status}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
