export type IntegrationType =
  | "rest_api"
  | "commerce_ml"
  | "xml_export"
  | "csv_import"
  | "webhook";

export type IntegrationSyncStatus =
  | "idle"
  | "pending"
  | "syncing"
  | "success"
  | "error"
  | "disabled";

export type SyncJobType = "full" | "incremental" | "partial";
export type SyncJobStatus = "queued" | "running" | "completed" | "failed" | "cancelled";

export type AvailabilityStatus =
  | "in_stock"
  | "low_stock"
  | "out_of_stock"
  | "on_order"
  | "unknown";

export interface IntegrationRecord {
  id: string;
  company_id: string;
  type: IntegrationType;
  name: string;
  api_url: string | null;
  login: string | null;
  password_encrypted: string | null;
  token_encrypted: string | null;
  config: Record<string, unknown>;
  sync_status: IntegrationSyncStatus;
  sync_interval_minutes: number;
  rate_limit_per_minute: number;
  last_sync_at: string | null;
  last_full_sync_at: string | null;
  last_error: string | null;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface SyncedProductRaw {
  external_id: string;
  article: string;
  brand: string;
  title: string;
  description?: string | null;
  images?: string[];
  price: number;
  stock: number;
  warehouse?: string | null;
  category?: string | null;
  oem_number?: string | null;
  availability?: AvailabilityStatus;
  delivery_days?: number | null;
  updated_at?: string;
}

export interface SyncContext {
  companyId: string;
  integrationId: string;
  jobId: string;
  jobType: SyncJobType;
  since?: string;
  productIds?: string[];
}

export interface SyncResult {
  processed: number;
  created: number;
  updated: number;
  failed: number;
  errors: Array<{ externalId: string; message: string }>;
}

export interface FetchProductsResult {
  products: SyncedProductRaw[];
  hasMore: boolean;
  cursor?: string;
}
