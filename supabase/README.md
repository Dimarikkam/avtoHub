# AutoHub — Supabase Database

## Apply migrations

```bash
# Local
supabase start
supabase db reset

# Remote project
supabase link --project-ref <your-project-ref>
supabase db push
```

## Schema overview

| Table | Description |
|-------|-------------|
| `users` | Profile row per `auth.users` (use this table in app code) |
| `profiles` | **View** — alias of `users` for backward compatibility |
| `cars` | User vehicles |
| `stores` | Parts sellers |
| `parts` | Catalog items |
| `service_categories` | Service taxonomy |
| `services` | Auto repair shops |
| `service_offerings` | Price list per service |
| `orders` / `order_items` | Parts orders |
| `reservations` | Part hold/reserve |
| `appointments` | Service bookings |
| `favorites` | Saved parts/stores/services |
| `reviews` | Ratings |

## Enums

- `user_role`, `order_status`, `reservation_status`, `appointment_status`
- `review_target_type`, `favorite_target_type`
- `delivery_method`, `payment_method`

## RLS

- Catalog (`stores`, `parts`, `services`, …) — public read for active rows
- Users — own `cars`, `orders`, `appointments`, `favorites`, `reviews`
- `store_owner` — manage own store and parts
- `service_owner` — manage own service and offerings
- `admin` — full access via `is_admin()`

## Environment

Copy `.env.example` → `.env.local` and set:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
