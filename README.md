# AutoHub

Production-ready Next.js 15 app with **Feature-Sliced Design** architecture.

## Stack

- Next.js 15 (App Router) · TypeScript · Tailwind CSS · shadcn/ui
- Zustand · React Hook Form · Zod · Framer Motion · Supabase

## Project structure

```
src/
├── app/                 # Next.js routes (thin pages)
├── components/          # shadcn/ui re-exports → shared/ui
├── features/            # User scenarios (search, catalog, auth, cart…)
├── entities/            # Business entities (part, service, order…)
├── widgets/             # Composite UI blocks (layout, hero…)
├── shared/              # UI kit, config, utils
│   ├── ui/              # shadcn components
│   ├── config/          # theme, breakpoints, fonts, constants
│   └── lib/             # cn(), formatters
├── services/            # API & data layer (Supabase, mock, domain services)
├── hooks/               # Shared React hooks
├── lib/                 # Cross-cutting logic (search, validations)
├── store/               # Zustand global state
└── types/               # TypeScript domain types
```

## Path aliases

| Alias | Path |
|-------|------|
| `@/app/*` | `src/app/*` |
| `@/components/*` | `src/components/*` |
| `@/features/*` | `src/features/*` |
| `@/entities/*` | `src/entities/*` |
| `@/widgets/*` | `src/widgets/*` |
| `@/shared/*` | `src/shared/*` |
| `@/services/*` | `src/services/*` |
| `@/hooks/*` | `src/hooks/*` |
| `@/lib/*` | `src/lib/*` |
| `@/store/*` | `src/store/*` |
| `@/types/*` | `src/types/*` |

## Layer rules

```
app → widgets → features → entities → shared
                    ↓
              services, store, hooks, lib, types
```

- **app** — routing only, imports from widgets/features
- **widgets** — page sections (header, shell, hero)
- **features** — business actions (search, filters, booking)
- **entities** — domain models + entity UI (PartCard)
- **shared** — design system, no business logic
- **services** — data fetching, Supabase, mock API

## Quick start

```bash
cp .env.example .env.local
npm install
npm run dev
```

## Theme & breakpoints

- Primary: `hsl(217 91% 50%)` · Radius: `20px`
- Breakpoints: `xs 375` · `sm 640` · `md 768` · `lg 1024` · `xl 1280` · `2xl 1536`

Configured in `src/shared/config/` and `tailwind.config.ts`.

## shadcn/ui

```bash
npx shadcn@latest add [component]
```

Components install to `src/shared/ui/`, aliases in `components.json`.
