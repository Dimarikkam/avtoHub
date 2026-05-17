# Database Schema — 1C Integration

## Core tables

| Table | Purpose |
|-------|---------|
| `companies` | Multi-tenant partner (store owner business) |
| `integrations` | 1C connection credentials and sync state |
| `synced_products` | Raw catalog row per company from 1C |
| `product_master` | Deduplicated product (aggregator) |
| `product_offers` | Seller offer: price, stock, warehouse |
| `sync_jobs` | Queue job persistence |
| `sync_logs` | Operational logs |
| `audit_logs` | Security / compliance audit |
| `integration_api_keys` | Webhook & API authentication |

## Relationships

- `companies` 1—N `integrations`
- `companies` 1—N `synced_products`
- `synced_products` 1—1 `product_offers` (per seller)
- `product_master` 1—N `product_offers` (many sellers, one product)
- `stores.company_id` → `companies.id`

## Deduplication key

```sql
canonical_key = lower(brand) || '|' || lower(article) || '|' || lower(oem)
```

Function: `build_canonical_key(brand, article, oem)`

After each upsert: `upsert_product_offer_from_synced(synced_product_id)` refreshes `product_master.best_price`, `total_stock`, `offers_count`.

## Migrations

- `004_1c_integration.sql` — full integration schema
- `005_catalog_aggregate_functions.sql` — RPC helpers

Apply: `supabase db push`
