-- =============================================================================
-- AutoHub — 1C multi-tenant integration (enterprise aggregator)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- ENUMS
-- -----------------------------------------------------------------------------

CREATE TYPE integration_type AS ENUM (
  'rest_api',
  'commerce_ml',
  'xml_export',
  'csv_import',
  'webhook'
);

CREATE TYPE integration_sync_status AS ENUM (
  'idle',
  'pending',
  'syncing',
  'success',
  'error',
  'disabled'
);

CREATE TYPE sync_job_type AS ENUM (
  'full',
  'incremental',
  'partial'
);

CREATE TYPE sync_job_status AS ENUM (
  'queued',
  'running',
  'completed',
  'failed',
  'cancelled'
);

CREATE TYPE availability_status AS ENUM (
  'in_stock',
  'low_stock',
  'out_of_stock',
  'on_order',
  'unknown'
);

CREATE TYPE audit_action AS ENUM (
  'sync_started',
  'sync_completed',
  'sync_failed',
  'integration_created',
  'integration_updated',
  'integration_disabled',
  'webhook_received',
  'api_key_created',
  'api_key_revoked',
  'product_upserted',
  'product_deleted'
);

-- -----------------------------------------------------------------------------
-- COMPANIES (multi-tenant)
-- -----------------------------------------------------------------------------

CREATE TABLE public.companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES public.users (id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  legal_name TEXT,
  inn TEXT,
  phone TEXT,
  email TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  settings JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT companies_slug_unique UNIQUE (slug)
);

CREATE TRIGGER companies_set_updated_at
  BEFORE UPDATE ON public.companies
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_companies_owner_id ON public.companies (owner_id);
CREATE INDEX idx_companies_slug ON public.companies (slug);
CREATE INDEX idx_companies_active ON public.companies (is_active) WHERE is_active = TRUE;

-- Link stores to companies
ALTER TABLE public.stores
  ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES public.companies (id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_stores_company_id ON public.stores (company_id);

-- -----------------------------------------------------------------------------
-- INTEGRATIONS (1C connection per company)
-- -----------------------------------------------------------------------------

CREATE TABLE public.integrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES public.companies (id) ON DELETE CASCADE,
  type integration_type NOT NULL,
  name TEXT NOT NULL DEFAULT '1С интеграция',
  api_url TEXT,
  login TEXT,
  password_encrypted TEXT,
  token_encrypted TEXT,
  config JSONB NOT NULL DEFAULT '{}'::JSONB,
  sync_status integration_sync_status NOT NULL DEFAULT 'idle',
  sync_interval_minutes INT NOT NULL DEFAULT 5 CHECK (sync_interval_minutes >= 1),
  rate_limit_per_minute INT NOT NULL DEFAULT 60 CHECK (rate_limit_per_minute >= 1),
  last_sync_at TIMESTAMPTZ,
  last_full_sync_at TIMESTAMPTZ,
  last_error TEXT,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT integrations_company_type_unique UNIQUE (company_id, type)
);

CREATE TRIGGER integrations_set_updated_at
  BEFORE UPDATE ON public.integrations
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_integrations_company_id ON public.integrations (company_id);
CREATE INDEX idx_integrations_sync_status ON public.integrations (sync_status);
CREATE INDEX idx_integrations_enabled ON public.integrations (is_enabled) WHERE is_enabled = TRUE;

-- -----------------------------------------------------------------------------
-- SYNCED PRODUCTS (raw catalog from 1C per company)
-- -----------------------------------------------------------------------------

CREATE TABLE public.synced_products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  external_id TEXT NOT NULL,
  company_id UUID NOT NULL REFERENCES public.companies (id) ON DELETE CASCADE,
  integration_id UUID REFERENCES public.integrations (id) ON DELETE SET NULL,
  article TEXT NOT NULL,
  brand TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  images JSONB NOT NULL DEFAULT '[]'::JSONB,
  price DECIMAL(14, 2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  warehouse TEXT,
  category TEXT,
  oem_number TEXT,
  availability availability_status NOT NULL DEFAULT 'unknown',
  delivery_days INT,
  sync_hash TEXT,
  updated_from_1c_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT synced_products_company_external_unique UNIQUE (company_id, external_id)
);

CREATE TRIGGER synced_products_set_updated_at
  BEFORE UPDATE ON public.synced_products
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_synced_products_company_id ON public.synced_products (company_id);
CREATE INDEX idx_synced_products_integration_id ON public.synced_products (integration_id);
CREATE INDEX idx_synced_products_article ON public.synced_products (article);
CREATE INDEX idx_synced_products_brand ON public.synced_products (brand);
CREATE INDEX idx_synced_products_oem ON public.synced_products (oem_number) WHERE oem_number IS NOT NULL;
CREATE INDEX idx_synced_products_updated ON public.synced_products (updated_from_1c_at DESC);
CREATE INDEX idx_synced_products_active_stock ON public.synced_products (company_id, stock) WHERE is_active = TRUE AND stock > 0;
CREATE INDEX idx_synced_products_search ON public.synced_products USING gin (
  to_tsvector(
    'russian',
    coalesce(title, '') || ' ' || coalesce(brand, '') || ' ' || coalesce(article, '') || ' ' || coalesce(oem_number, '')
  )
);

-- -----------------------------------------------------------------------------
-- PRODUCT MASTER (deduplicated aggregator catalog)
-- -----------------------------------------------------------------------------

CREATE TABLE public.product_master (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  canonical_key TEXT NOT NULL,
  article TEXT NOT NULL,
  brand TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  images JSONB NOT NULL DEFAULT '[]'::JSONB,
  category TEXT,
  oem_number TEXT,
  offers_count INT NOT NULL DEFAULT 0,
  best_price DECIMAL(14, 2),
  total_stock INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT product_master_canonical_key_unique UNIQUE (canonical_key)
);

CREATE TRIGGER product_master_set_updated_at
  BEFORE UPDATE ON public.product_master
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_product_master_brand_article ON public.product_master (brand, article);
CREATE INDEX idx_product_master_oem ON public.product_master (oem_number) WHERE oem_number IS NOT NULL;
CREATE INDEX idx_product_master_best_price ON public.product_master (best_price) WHERE best_price IS NOT NULL;
CREATE INDEX idx_product_master_search ON public.product_master USING gin (
  to_tsvector(
    'russian',
    coalesce(title, '') || ' ' || coalesce(brand, '') || ' ' || coalesce(article, '') || ' ' || coalesce(oem_number, '')
  )
);

-- -----------------------------------------------------------------------------
-- PRODUCT OFFERS (seller offer per company / synced product)
-- -----------------------------------------------------------------------------

CREATE TABLE public.product_offers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  master_product_id UUID NOT NULL REFERENCES public.product_master (id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES public.companies (id) ON DELETE CASCADE,
  synced_product_id UUID NOT NULL REFERENCES public.synced_products (id) ON DELETE CASCADE,
  store_id UUID REFERENCES public.stores (id) ON DELETE SET NULL,
  price DECIMAL(14, 2) NOT NULL CHECK (price >= 0),
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  warehouse TEXT,
  availability availability_status NOT NULL DEFAULT 'unknown',
  delivery_days INT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT product_offers_synced_product_unique UNIQUE (synced_product_id)
);

CREATE INDEX idx_product_offers_master ON public.product_offers (master_product_id);
CREATE INDEX idx_product_offers_company ON public.product_offers (company_id);
CREATE INDEX idx_product_offers_price ON public.product_offers (price);
CREATE INDEX idx_product_offers_stock ON public.product_offers (stock) WHERE stock > 0;
CREATE INDEX idx_product_offers_active ON public.product_offers (is_active) WHERE is_active = TRUE;

-- -----------------------------------------------------------------------------
-- SYNC JOBS (queue persistence + audit)
-- -----------------------------------------------------------------------------

CREATE TABLE public.sync_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES public.companies (id) ON DELETE CASCADE,
  integration_id UUID NOT NULL REFERENCES public.integrations (id) ON DELETE CASCADE,
  job_type sync_job_type NOT NULL DEFAULT 'incremental',
  status sync_job_status NOT NULL DEFAULT 'queued',
  payload JSONB NOT NULL DEFAULT '{}'::JSONB,
  items_processed INT NOT NULL DEFAULT 0,
  items_created INT NOT NULL DEFAULT 0,
  items_updated INT NOT NULL DEFAULT 0,
  items_failed INT NOT NULL DEFAULT 0,
  error_message TEXT,
  retry_count INT NOT NULL DEFAULT 0,
  max_retries INT NOT NULL DEFAULT 3,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sync_jobs_company ON public.sync_jobs (company_id, created_at DESC);
CREATE INDEX idx_sync_jobs_integration ON public.sync_jobs (integration_id, created_at DESC);
CREATE INDEX idx_sync_jobs_status ON public.sync_jobs (status) WHERE status IN ('queued', 'running');

-- -----------------------------------------------------------------------------
-- SYNC LOGS (operational logging)
-- -----------------------------------------------------------------------------

CREATE TABLE public.sync_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID REFERENCES public.companies (id) ON DELETE CASCADE,
  integration_id UUID REFERENCES public.integrations (id) ON DELETE CASCADE,
  sync_job_id UUID REFERENCES public.sync_jobs (id) ON DELETE SET NULL,
  level TEXT NOT NULL DEFAULT 'info' CHECK (level IN ('debug', 'info', 'warn', 'error')),
  message TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sync_logs_company ON public.sync_logs (company_id, created_at DESC);
CREATE INDEX idx_sync_logs_job ON public.sync_logs (sync_job_id);
CREATE INDEX idx_sync_logs_level ON public.sync_logs (level, created_at DESC);

-- -----------------------------------------------------------------------------
-- AUDIT LOGS (compliance / security)
-- -----------------------------------------------------------------------------

CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID REFERENCES public.companies (id) ON DELETE SET NULL,
  user_id UUID REFERENCES public.users (id) ON DELETE SET NULL,
  action audit_action NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_company ON public.audit_logs (company_id, created_at DESC);
CREATE INDEX idx_audit_logs_action ON public.audit_logs (action, created_at DESC);

-- -----------------------------------------------------------------------------
-- INTEGRATION API KEYS (company dashboard)
-- -----------------------------------------------------------------------------

CREATE TABLE public.integration_api_keys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES public.companies (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  key_prefix TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  scopes TEXT[] NOT NULL DEFAULT ARRAY['sync:read', 'sync:write'],
  last_used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_integration_api_keys_company ON public.integration_api_keys (company_id);
CREATE INDEX idx_integration_api_keys_hash ON public.integration_api_keys (key_hash) WHERE is_revoked = FALSE;

-- -----------------------------------------------------------------------------
-- CANONICAL KEY HELPER
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.build_canonical_key(
  p_brand TEXT,
  p_article TEXT,
  p_oem TEXT DEFAULT NULL
)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT lower(trim(coalesce(p_brand, ''))) || '|' || lower(trim(coalesce(p_article, ''))) || '|' || lower(trim(coalesce(p_oem, '')));
$$;

-- -----------------------------------------------------------------------------
-- RLS (service role bypasses; owners see own company data)
-- -----------------------------------------------------------------------------

ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.synced_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integration_api_keys ENABLE ROW LEVEL SECURITY;

-- Public read aggregated catalog
CREATE POLICY product_master_public_read ON public.product_master
  FOR SELECT USING (TRUE);

CREATE POLICY product_offers_public_read ON public.product_offers
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY synced_products_public_read ON public.synced_products
  FOR SELECT USING (is_active = TRUE);

-- Company owners manage integrations
CREATE POLICY companies_owner_all ON public.companies
  FOR ALL USING (owner_id = auth.uid());

CREATE POLICY integrations_company_owner ON public.integrations
  FOR ALL USING (
    company_id IN (SELECT id FROM public.companies WHERE owner_id = auth.uid())
  );

CREATE POLICY sync_jobs_company_owner ON public.sync_jobs
  FOR SELECT USING (
    company_id IN (SELECT id FROM public.companies WHERE owner_id = auth.uid())
  );

CREATE POLICY sync_logs_company_owner ON public.sync_logs
  FOR SELECT USING (
    company_id IN (SELECT id FROM public.companies WHERE owner_id = auth.uid())
  );

CREATE POLICY audit_logs_company_owner ON public.audit_logs
  FOR SELECT USING (
    company_id IN (SELECT id FROM public.companies WHERE owner_id = auth.uid())
  );

CREATE POLICY api_keys_company_owner ON public.integration_api_keys
  FOR ALL USING (
    company_id IN (SELECT id FROM public.companies WHERE owner_id = auth.uid())
  );
