# AutoHub

**Мультиарендный маркетплейс автозапчастей и автосервисов** — агрегатор предложений от партнёрских компаний с синхронизацией каталога из **1С**, без ручного ввода товаров. Мобильный iOS-подобный UI, Next.js 15 App Router, Supabase PostgreSQL.

> **Краткое описание для GitHub (About):**  
> Next.js 15 · React 19 · TypeScript · Supabase · 1С (REST, CommerceML, XML, CSV, webhook) · Redis/BullMQ · каталог, сервисы, корзина, заказы, интеграции партнёров · FSD-архитектура

---

## Стек технологий

### Frontend
| Технология | Назначение |
|------------|------------|
| **Next.js 15** (App Router) | SSR/RSC, API Routes, middleware, image optimization |
| **React 19** | UI |
| **TypeScript 5** | Типизация |
| **Tailwind CSS 3** | Стили, iOS-like design system |
| **shadcn/ui** (Radix UI) | Компоненты: Dialog, Sheet, Select, Tabs, Toast… |
| **Zustand 5** | Глобальное состояние (корзина, auth, профиль, заказы…) |
| **React Hook Form + Zod** | Формы и валидация |
| **Framer Motion 11** | Анимации (детали сервисов и др.) |
| **Lucide React** | Иконки |
| **date-fns** | Даты |
| **Vaul** | Bottom sheets |

### Backend & данные
| Технология | Назначение |
|------------|------------|
| **Supabase** (PostgreSQL + Auth + RLS) | БД, аутентификация, серверный клиент |
| **@supabase/ssr** | Сессии в middleware и RSC |
| **Zod** | Валидация API-запросов |
| **Redis (ioredis)** | Кэш интеграций |
| **BullMQ** | Очередь задач синхронизации |
| **tsx** | Sync worker (Node) |

### Инфраструктура
| Технология | Назначение |
|------------|------------|
| **Docker Compose** | Redis + sync-worker |
| **ESLint 9** (eslint-config-next) | Линтинг |
| **Google Maps API** | Карта автосервисов (опционально) |

---

## Что реализовано

### Каталог запчастей (агрегатор)
- Поиск и фильтры: категория, бренд, цена, наличие, сортировка
- Карточки товаров с ценой, рейтингом, наличием, изображениями
- Страница товара с **несколькими офферами** от разных продавцов (лучшая цена, склад)
- Данные из `product_master` / `product_offers` — агрегация после синка из 1С
- API: `GET /api/catalog/products`, `GET /api/catalog/products/[id]`
- Mock-данные **удалены** — только Supabase/API

### Автосервисы
- **9 категорий**: ТО, двигатель, подвеска, тормоза, покраска, пескоструй, полировка, детейлинг, диагностика
- Список с фильтрами, сортировкой, вкладками категорий
- Карточки: рейтинг, адрес, расстояние, цены, фото, онлайн-запись
- Карта сервисов (`ServicesMapView`)
- Детальная страница и **бронирование** (`/services/[id]/book`)
- API: `GET /api/services`, `GET /api/services/[id]`

### Покупки и заказы
- Корзина (Zustand, persist)
- Оформление заказа (`/checkout`)
- История заказов (`/orders`)
- API: `GET/POST /api/orders`, `GET /api/orders/[id]`

### Запись в сервис
- Создание и управление записями
- API: `GET/POST /api/appointments`, `PATCH /api/appointments/[id]`

### Поиск
- Глобальный поиск (`/search`)
- API: `GET /api/search`

### Профиль пользователя
- Личные данные, настройки, SMS-уведомления
- Адреса, автомобили, избранное, способы оплаты
- Поддержка, уведомления
- Демо-вход (`loginDemo`) для разработки

### Кабинет партнёра (интеграции 1С)
- Dashboard: `/profile/integrations` — `IntegrationDashboard`
- Подключение интеграций, ручной запуск синка, статусы
- API: `GET/POST /api/integrations`, `POST /api/integrations/[id]/sync`
- API компании: `GET /api/company/dashboard`

---

## Интеграция с 1С (enterprise)

Мультиарендная модель: каждая **company** подключает свою 1С; товары попадают в `synced_products`, затем в агрегатор `product_master` + `product_offers`.

### Типы подключения (адаптеры)
| Тип | Описание |
|-----|----------|
| `rest_api` | REST API 1С |
| `commerce_ml` | CommerceML 2.x |
| `xml_export` | XML-выгрузка |
| `csv_import` | CSV-импорт |
| `webhook` | Push от 1С |

### Движок синхронизации
- **Sync Engine** — нормализация, upsert, retry, логирование
- **Очередь BullMQ** + **worker** (`workers/sync-worker.ts`, `npm run worker:sync`)
- **Cron**: `GET /api/cron/sync` (защита `CRON_SECRET`)
- **Webhook**: `POST /api/webhooks/1c/[companyId]`
- Шифрование credentials (`INTEGRATION_ENCRYPTION_KEY`)
- Rate limiting, Redis-кэш, audit logs

### Таблицы БД (миграции Supabase)
- `companies`, `integrations`, `synced_products`
- `product_master`, `product_offers` (агрегатор)
- `sync_jobs`, `sync_logs`, `audit_logs`, `integration_api_keys`
- Функции: `upsert_product_offer_from_synced`, `refresh_product_master_stats`

Документация: [`docs/architecture/`](docs/architecture/) — ER-диаграммы, sync flow, схема БД.

---

## API (Next.js Route Handlers)

| Маршрут | Назначение |
|---------|------------|
| `/api/catalog/products` | Каталог агрегатора |
| `/api/parts`, `/api/parts/[id]` | Запчасти (legacy/domain) |
| `/api/services`, `/api/services/[id]` | Автосервисы |
| `/api/stores`, `/api/stores/[id]` | Магазины |
| `/api/search` | Поиск |
| `/api/orders`, `/api/orders/[id]` | Заказы |
| `/api/appointments`, `/api/appointments/[id]` | Записи |
| `/api/integrations`, `/api/integrations/[id]/sync` | 1С интеграции |
| `/api/company/dashboard` | Дашборд компании |
| `/api/webhooks/1c/[companyId]` | Webhook 1С |
| `/api/cron/sync` | Плановый синк |

---

## Оптимизация производительности

- **SSR главной**: параллельная загрузка каталога и сервисов (`getHomePageData` + `React.cache`)
- **Без client waterfall** на популярных блоках — данные с сервера
- **dynamic()** для тяжёлых клиентских виджетов (баннеры, sidebar, pull-to-refresh)
- **Middleware**: Supabase session только на защищённых путях (`/profile`, `/orders`, `/checkout`…)
- **next.config**: `optimizePackageImports`, кэш статики, размеры изображений
- **Каталог**: debounce фильтров 280ms, skeleton, stale-while-revalidate
- **CSS**: `content-visibility` на карточках
- `loading.tsx` для главной и каталога

---

## Архитектура (Feature-Sliced Design)

```
src/
├── app/              # Next.js routes + API
├── widgets/          # home, layout, hero
├── features/         # catalog, services, cart, checkout, profile, company…
├── entities/         # part, service, order, appointment
├── shared/           # UI kit (shadcn), config, utils
├── services/         # API layer, Supabase repos, domain services
├── integrations/     # 1C adapters, sync engine, queue, security
├── store/            # Zustand
├── hooks/            # debounce, pull-to-refresh, haptic…
├── lib/              # validations, server helpers
└── types/            # TypeScript types
```

**Правило зависимостей:** `app → widgets → features → entities → shared`  
Данные: `services`, `integrations` — без UI.

---

## Страницы приложения

| Путь | Описание |
|------|----------|
| `/` | Главная: поиск, категории, акции, популярное |
| `/catalog` | Каталог запчастей |
| `/parts/[id]` | Карточка товара + офферы |
| `/services` | Список автосервисов |
| `/services/[id]` | Детали сервиса |
| `/services/[id]/book` | Онлайн-запись |
| `/search` | Глобальный поиск |
| `/cart` | Корзина |
| `/checkout` | Оформление |
| `/orders` | Заказы |
| `/profile/*` | Профиль, настройки, интеграции 1С |
| `/auth/login` | Вход |
| `/notifications` | Уведомления |

---

## Быстрый старт

### 1. Переменные окружения

```bash
cp .env.example .env.local
```

Заполните: Supabase URL/keys, при необходимости Google Maps, Redis, секреты 1С (`INTEGRATION_ENCRYPTION_KEY`, `CRON_SECRET`, `WEBHOOK_SIGNING_SECRET`).

### 2. База данных

Примените миграции в Supabase (по порядку):

```
supabase/migrations/001_initial_schema.sql
002_seed_service_categories.sql
003_profiles_compat_view.sql
004_1c_integration.sql
005_catalog_aggregate_functions.sql
```

### 3. Запуск

```bash
npm install
npm run dev          # http://localhost:3000
npm run docker:up    # Redis для очереди
npm run worker:sync  # воркер синхронизации 1С
```

### 4. Сборка

```bash
npm run build
npm start
```

---

## NPM-скрипты

| Скрипт | Описание |
|--------|----------|
| `npm run dev` | Dev-сервер |
| `npm run build` | Production build |
| `npm run start` | Production server |
| `npm run lint` | ESLint |
| `npm run worker:sync` | Sync worker (BullMQ) |
| `npm run docker:up` | Redis в Docker |
| `npm run cron:sync` | Ручной вызов cron-синка |
| `npm run db:types` | Генерация типов Supabase |

---

## Дизайн-система

- iOS-подобный UI: скругления 20px, тени, haptic feedback
- Primary: `hsl(217 91% 50%)`
- Breakpoints: `xs 375` · `sm 640` · `md 768` · `lg 1024` · `xl 1280` · `2xl 1536`
- Конфиг: `src/shared/config/`, `tailwind.config.ts`, `.cursor/rules/ios-design-system.mdc`

```bash
npx shadcn@latest add [component]   # → src/shared/ui/
```

---

## Path aliases

| Alias | Path |
|-------|------|
| `@/app/*` | `src/app/*` |
| `@/features/*` | `src/features/*` |
| `@/widgets/*` | `src/widgets/*` |
| `@/entities/*` | `src/entities/*` |
| `@/shared/*` | `src/shared/*` |
| `@/services/*` | `src/services/*` |
| `@/integrations/*` | `src/integrations/*` |
| `@/store/*` | `src/store/*` |
| `@/hooks/*` | `src/hooks/*` |
| `@/lib/*` | `src/lib/*` |
| `@/types/*` | `src/types/*` |

---

## Безопасность

- `.env.local` и секреты **не коммитятся** (см. `.gitignore`)
- Пароли интеграций 1С хранятся зашифрованными
- Cron и webhooks защищены секретами
- RLS Supabase на таблицах (см. миграции)

---

## Лицензия

Private / уточните у владельца репозитория.
