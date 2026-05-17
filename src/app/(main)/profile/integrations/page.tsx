"use client";

import { MobileScreen } from "@/shared/ui/mobile-screen";
import { IntegrationDashboard } from "@/features/company/ui/integration-dashboard";

/** Demo company — replace with user's company from auth context */
const DEMO_COMPANY_ID = process.env.NEXT_PUBLIC_DEMO_COMPANY_ID ?? "";

export default function IntegrationsPage() {
  return (
    <MobileScreen title="Интеграция 1С" subtitle="Синхронизация каталога">
      {DEMO_COMPANY_ID ? (
        <IntegrationDashboard companyId={DEMO_COMPANY_ID} />
      ) : (
        <p className="text-sm text-muted-foreground">
          Укажите NEXT_PUBLIC_DEMO_COMPANY_ID или создайте компанию в Supabase.
        </p>
      )}
    </MobileScreen>
  );
}
