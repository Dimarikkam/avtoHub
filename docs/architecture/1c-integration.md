# AutoHub — 1C Integration Architecture

## Overview

AutoHub is a **multi-tenant aggregator** of auto parts. Products are **never entered manually** — they sync from each partner company's 1C instance.

```mermaid
erDiagram
    companies ||--o{ integrations : has
    companies ||--o{ stores : operates
    companies ||--o{ synced_products : owns
    integrations ||--o{ sync_jobs : runs
    integrations ||--o{ sync_logs : writes
    synced_products ||--|| product_offers : maps
    product_master ||--o{ product_offers : aggregates
    companies ||--o{ product_offers : sells
    companies ||--o{ integration_api_keys : authenticates

    companies {
        uuid id PK
        text name
        text slug
        uuid owner_id
    }

    integrations {
        uuid id PK
        uuid company_id FK
        integration_type type
        text api_url
        text login
        text password_encrypted
        integration_sync_status sync_status
        timestamptz last_sync_at
    }

    synced_products {
        uuid id PK
        text external_id
        uuid company_id FK
        text article
        text brand
        text title
        jsonb images
        decimal price
        int stock
        text warehouse
    }

    product_master {
        uuid id PK
        text canonical_key UK
        text article
        text brand
        decimal best_price
        int total_stock
    }

    product_offers {
        uuid id PK
        uuid master_product_id FK
        uuid company_id FK
        uuid synced_product_id FK
        decimal price
        int stock
    }
```

## Sync Flow

```mermaid
sequenceDiagram
    participant Cron as Cron / Manual
    participant Queue as Redis BullMQ
    participant Worker as Sync Worker
    participant Engine as Sync Engine
    participant Adapter as 1C Adapter
    participant DB as PostgreSQL

    Cron->>Queue: enqueue sync job
    Worker->>Engine: runJob(jobId)
    Engine->>Adapter: fetchProducts()
    Adapter-->>Engine: SyncedProductRaw[]
    Engine->>Engine: normalize + hash
    Engine->>DB: upsert synced_products
    Engine->>DB: upsert_product_offer_from_synced()
    Engine->>DB: refresh product_master stats
```

## Integration Types

| Type | Protocol | Use case |
|------|----------|----------|
| `rest_api` | HTTP JSON | 1C HTTP-сервис (OData/REST) |
| `commerce_ml` | CommerceML 2.x XML | Standard 1C exchange |
| `xml_export` | XML feed URL | Scheduled file export |
| `csv_import` | CSV URL | Legacy exports |
| `webhook` | POST JSON | Real-time stock/price updates |

## Sync Modes

- **Full** — entire catalog reload
- **Incremental** — `modifiedSince` / hash diff (every 5 min cron)
- **Partial** — specific `productIds` or webhook payload

## Aggregator Search

1. `synced_products` — raw per-company catalog from 1C
2. `product_master` — deduplicated by `canonical_key = brand|article|oem`
3. `product_offers` — seller offers with price, stock, warehouse
4. Search ranks by best price, stock, distance (store geo)

## Production Stack

| Component | Technology |
|-----------|------------|
| API | Next.js App Router |
| Database | Supabase PostgreSQL |
| Queue | Redis + BullMQ |
| Worker | `workers/sync-worker.ts` |
| Cron | `GET /api/cron/sync` (Vercel Cron / external) |
| Cache | Redis + in-memory fallback |
| Secrets | AES-256-GCM (`INTEGRATION_ENCRYPTION_KEY`) |
| Observability | `sync_logs`, `audit_logs`, job metrics |

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
INTEGRATION_ENCRYPTION_KEY=
REDIS_URL=redis://localhost:6379
CRON_SECRET=
WEBHOOK_SIGNING_SECRET=
NEXT_PUBLIC_DEMO_COMPANY_ID=
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/catalog/products` | Aggregated catalog search |
| GET | `/api/catalog/products/:id` | Product + all seller offers |
| GET/POST | `/api/integrations` | Manage 1C connections |
| POST | `/api/integrations/:id/sync` | Trigger manual sync |
| POST | `/api/webhooks/1c/:companyId` | Webhook ingestion |
| GET | `/api/cron/sync` | Schedule periodic syncs |
| GET | `/api/company/dashboard` | Partner dashboard stats |
