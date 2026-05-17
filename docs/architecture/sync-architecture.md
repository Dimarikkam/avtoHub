# Sync Architecture

## Components

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│ Cron 5min   │────▶│ Redis Queue  │────▶│ Sync Worker │
│ Manual API  │     │ (BullMQ)     │     │ processSync │
│ Webhook     │     └──────────────┘     └──────┬──────┘
└─────────────┘                                  │
                                                 ▼
                                          ┌─────────────┐
                                          │ Sync Engine │
                                          └──────┬──────┘
                                                 │
                    ┌────────────────────────────┼────────────────────────────┐
                    ▼                            ▼                            ▼
              REST API                    CommerceML                      Webhook
              XML Export                  CSV Import
```

## Sync modes

| Mode | Trigger | Behavior |
|------|---------|----------|
| `full` | Manual dashboard | Full catalog reload |
| `incremental` | Cron every N min | `modifiedSince` / hash skip unchanged |
| `partial` | Webhook / API | Specific product IDs |

## Retry & resilience

- BullMQ: 3 attempts, exponential backoff 5s
- Engine: `withRetry()` on adapter fetch
- Job status: `queued` → `running` → `completed` | `failed`
- Failed items logged in `sync_jobs.error_message` and `sync_logs`

## Observability

- `sync_logs` — debug/info/warn/error per job
- `audit_logs` — sync_started, sync_completed, webhook_received
- Dashboard: `/api/company/dashboard?company_id=`

## Run locally

```bash
docker compose up -d redis
npm run worker:sync
npm run dev
```

Cron (external): `GET /api/cron/sync` with `Authorization: Bearer $CRON_SECRET`
