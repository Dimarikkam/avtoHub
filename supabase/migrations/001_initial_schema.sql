-- =============================================================================
-- AutoHub — PostgreSQL schema for Supabase
-- Apply: supabase db push  |  supabase migration up
-- =============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- =============================================================================
-- ENUMS
-- =============================================================================

CREATE TYPE user_role AS ENUM (
  'customer',
  'store_owner',
  'service_owner',
  'admin'
);

CREATE TYPE order_status AS ENUM (
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled'
);

CREATE TYPE reservation_status AS ENUM (
  'pending',
  'confirmed',
  'ready',
  'completed',
  'cancelled'
);

CREATE TYPE appointment_status AS ENUM (
  'pending',
  'confirmed',
  'completed',
  'cancelled'
);

CREATE TYPE review_target_type AS ENUM (
  'store',
  'service',
  'part'
);

CREATE TYPE favorite_target_type AS ENUM (
  'part',
  'store',
  'service'
);

CREATE TYPE delivery_method AS ENUM (
  'delivery',
  'pickup'
);

CREATE TYPE payment_method AS ENUM (
  'card',
  'sbp',
  'cash'
);

-- =============================================================================
-- UTILITY: updated_at trigger
-- =============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- =============================================================================
-- USERS (extends auth.users)
-- =============================================================================

CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  role user_role NOT NULL DEFAULT 'customer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT users_email_unique UNIQUE (email)
);

CREATE TRIGGER users_set_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_users_role ON public.users (role);
CREATE INDEX idx_users_email ON public.users (email);

-- =============================================================================
-- CARS
-- =============================================================================

CREATE TABLE public.cars (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  year INT NOT NULL CHECK (year >= 1980 AND year <= EXTRACT(YEAR FROM NOW())::INT + 1),
  vin TEXT,
  license_plate TEXT,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER cars_set_updated_at
  BEFORE UPDATE ON public.cars
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_cars_user_id ON public.cars (user_id);
CREATE INDEX idx_cars_user_default ON public.cars (user_id, is_default) WHERE is_default = TRUE;

-- =============================================================================
-- STORES
-- =============================================================================

CREATE TABLE public.stores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES public.users (id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  phone TEXT NOT NULL,
  rating DECIMAL(3, 2) NOT NULL DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  reviews_count INT NOT NULL DEFAULT 0 CHECK (reviews_count >= 0),
  image_url TEXT,
  delivery_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER stores_set_updated_at
  BEFORE UPDATE ON public.stores
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_stores_owner_id ON public.stores (owner_id);
CREATE INDEX idx_stores_city ON public.stores (city);
CREATE INDEX idx_stores_active ON public.stores (is_active) WHERE is_active = TRUE;
CREATE INDEX idx_stores_location ON public.stores (lat, lng);

-- =============================================================================
-- PARTS
-- =============================================================================

CREATE TABLE public.parts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES public.stores (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  brand TEXT NOT NULL,
  oem_number TEXT,
  price DECIMAL(12, 2) NOT NULL CHECK (price >= 0),
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url TEXT,
  rating DECIMAL(3, 2) NOT NULL DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  reviews_count INT NOT NULL DEFAULT 0 CHECK (reviews_count >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER parts_set_updated_at
  BEFORE UPDATE ON public.parts
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_parts_store_id ON public.parts (store_id);
CREATE INDEX idx_parts_category ON public.parts (category);
CREATE INDEX idx_parts_brand ON public.parts (brand);
CREATE INDEX idx_parts_price ON public.parts (price);
CREATE INDEX idx_parts_stock ON public.parts (stock) WHERE stock > 0;
CREATE INDEX idx_parts_active ON public.parts (is_active) WHERE is_active = TRUE;
CREATE INDEX idx_parts_name_trgm ON public.parts USING gin (name gin_trgm_ops);
CREATE INDEX idx_parts_search ON public.parts USING gin (
  to_tsvector('russian', coalesce(name, '') || ' ' || coalesce(brand, '') || ' ' || coalesce(oem_number, ''))
);

-- =============================================================================
-- SERVICE CATEGORIES
-- =============================================================================

CREATE TABLE public.service_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  icon TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT service_categories_slug_unique UNIQUE (slug)
);

CREATE TRIGGER service_categories_set_updated_at
  BEFORE UPDATE ON public.service_categories
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_service_categories_slug ON public.service_categories (slug);
CREATE INDEX idx_service_categories_sort ON public.service_categories (sort_order);

-- =============================================================================
-- SERVICES (auto repair shops)
-- =============================================================================

CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES public.users (id) ON DELETE SET NULL,
  category_id UUID NOT NULL REFERENCES public.service_categories (id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  description TEXT,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  phone TEXT NOT NULL,
  rating DECIMAL(3, 2) NOT NULL DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  reviews_count INT NOT NULL DEFAULT 0 CHECK (reviews_count >= 0),
  image_url TEXT,
  price_from DECIMAL(12, 2) NOT NULL DEFAULT 0 CHECK (price_from >= 0),
  working_hours TEXT NOT NULL DEFAULT '09:00–20:00',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER services_set_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_services_owner_id ON public.services (owner_id);
CREATE INDEX idx_services_category_id ON public.services (category_id);
CREATE INDEX idx_services_city ON public.services (city);
CREATE INDEX idx_services_active ON public.services (is_active) WHERE is_active = TRUE;
CREATE INDEX idx_services_location ON public.services (lat, lng);
CREATE INDEX idx_services_rating ON public.services (rating DESC);

-- Service offerings (price list per service)
CREATE TABLE public.service_offerings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  service_id UUID NOT NULL REFERENCES public.services (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(12, 2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  duration TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER service_offerings_set_updated_at
  BEFORE UPDATE ON public.service_offerings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_service_offerings_service_id ON public.service_offerings (service_id);

-- =============================================================================
-- ORDERS
-- =============================================================================

CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  store_id UUID NOT NULL REFERENCES public.stores (id) ON DELETE RESTRICT,
  status order_status NOT NULL DEFAULT 'pending',
  total DECIMAL(12, 2) NOT NULL CHECK (total >= 0),
  items_count INT NOT NULL DEFAULT 0 CHECK (items_count >= 0),
  delivery_method delivery_method NOT NULL DEFAULT 'delivery',
  payment_method payment_method NOT NULL DEFAULT 'card',
  delivery_address TEXT,
  promo_code TEXT,
  discount_amount DECIMAL(12, 2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  delivery_fee DECIMAL(12, 2) NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER orders_set_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_orders_user_id ON public.orders (user_id);
CREATE INDEX idx_orders_store_id ON public.orders (store_id);
CREATE INDEX idx_orders_status ON public.orders (status);
CREATE INDEX idx_orders_created_at ON public.orders (created_at DESC);
CREATE INDEX idx_orders_user_status ON public.orders (user_id, status);

CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES public.orders (id) ON DELETE CASCADE,
  part_id UUID NOT NULL REFERENCES public.parts (id) ON DELETE RESTRICT,
  quantity INT NOT NULL CHECK (quantity > 0),
  price DECIMAL(12, 2) NOT NULL CHECK (price >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_order_items_order_id ON public.order_items (order_id);
CREATE INDEX idx_order_items_part_id ON public.order_items (part_id);

-- =============================================================================
-- RESERVATIONS (hold parts in store)
-- =============================================================================

CREATE TABLE public.reservations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  part_id UUID NOT NULL REFERENCES public.parts (id) ON DELETE CASCADE,
  store_id UUID NOT NULL REFERENCES public.stores (id) ON DELETE CASCADE,
  quantity INT NOT NULL CHECK (quantity > 0),
  status reservation_status NOT NULL DEFAULT 'pending',
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER reservations_set_updated_at
  BEFORE UPDATE ON public.reservations
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_reservations_user_id ON public.reservations (user_id);
CREATE INDEX idx_reservations_part_id ON public.reservations (part_id);
CREATE INDEX idx_reservations_store_id ON public.reservations (store_id);
CREATE INDEX idx_reservations_status ON public.reservations (status);
CREATE INDEX idx_reservations_expires_at ON public.reservations (expires_at);

-- =============================================================================
-- APPOINTMENTS (service bookings)
-- =============================================================================

CREATE TABLE public.appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES public.services (id) ON DELETE RESTRICT,
  car_id UUID REFERENCES public.cars (id) ON DELETE SET NULL,
  offering_id UUID REFERENCES public.service_offerings (id) ON DELETE SET NULL,
  offering_name TEXT,
  offering_price DECIMAL(12, 2) CHECK (offering_price IS NULL OR offering_price >= 0),
  scheduled_at TIMESTAMPTZ NOT NULL,
  status appointment_status NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER appointments_set_updated_at
  BEFORE UPDATE ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_appointments_user_id ON public.appointments (user_id);
CREATE INDEX idx_appointments_service_id ON public.appointments (service_id);
CREATE INDEX idx_appointments_car_id ON public.appointments (car_id);
CREATE INDEX idx_appointments_status ON public.appointments (status);
CREATE INDEX idx_appointments_scheduled_at ON public.appointments (scheduled_at);
CREATE INDEX idx_appointments_service_date ON public.appointments (service_id, scheduled_at);

-- =============================================================================
-- FAVORITES
-- =============================================================================

CREATE TABLE public.favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  target_id UUID NOT NULL,
  target_type favorite_target_type NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT favorites_user_target_unique UNIQUE (user_id, target_id, target_type)
);

CREATE INDEX idx_favorites_user_id ON public.favorites (user_id);
CREATE INDEX idx_favorites_target ON public.favorites (target_id, target_type);

-- =============================================================================
-- REVIEWS
-- =============================================================================

CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
  target_id UUID NOT NULL,
  target_type review_target_type NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT reviews_user_target_unique UNIQUE (user_id, target_id, target_type)
);

CREATE TRIGGER reviews_set_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_reviews_user_id ON public.reviews (user_id);
CREATE INDEX idx_reviews_target ON public.reviews (target_id, target_type);
CREATE INDEX idx_reviews_rating ON public.reviews (rating);

-- =============================================================================
-- AUTH: auto-create user row on signup
-- =============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.raw_user_meta_data ->> 'avatar_url'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =============================================================================
-- ROW LEVEL SECURITY
-- =============================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_offerings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Helper: admin check
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- ----- users -----
CREATE POLICY "users_select_own_or_admin"
  ON public.users FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "users_update_own"
  ON public.users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ----- cars -----
CREATE POLICY "cars_select_own"
  ON public.cars FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "cars_insert_own"
  ON public.cars FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "cars_update_own"
  ON public.cars FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "cars_delete_own"
  ON public.cars FOR DELETE
  USING (auth.uid() = user_id);

-- ----- catalog: public read -----
CREATE POLICY "stores_select_public"
  ON public.stores FOR SELECT
  USING (is_active = TRUE OR owner_id = auth.uid() OR public.is_admin());

CREATE POLICY "parts_select_public"
  ON public.parts FOR SELECT
  USING (
    is_active = TRUE
    OR EXISTS (
      SELECT 1 FROM public.stores s
      WHERE s.id = parts.store_id AND s.owner_id = auth.uid()
    )
    OR public.is_admin()
  );

CREATE POLICY "service_categories_select_public"
  ON public.service_categories FOR SELECT
  USING (TRUE);

CREATE POLICY "services_select_public"
  ON public.services FOR SELECT
  USING (is_active = TRUE OR owner_id = auth.uid() OR public.is_admin());

CREATE POLICY "service_offerings_select_public"
  ON public.service_offerings FOR SELECT
  USING (
    is_active = TRUE
    OR EXISTS (
      SELECT 1 FROM public.services sv
      WHERE sv.id = service_offerings.service_id AND sv.owner_id = auth.uid()
    )
    OR public.is_admin()
  );

-- ----- store owners -----
CREATE POLICY "stores_manage_owner"
  ON public.stores FOR ALL
  USING (owner_id = auth.uid() OR public.is_admin())
  WITH CHECK (owner_id = auth.uid() OR public.is_admin());

CREATE POLICY "parts_manage_store_owner"
  ON public.parts FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.stores s
      WHERE s.id = parts.store_id AND s.owner_id = auth.uid()
    )
    OR public.is_admin()
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.stores s
      WHERE s.id = parts.store_id AND s.owner_id = auth.uid()
    )
    OR public.is_admin()
  );

-- ----- service owners -----
CREATE POLICY "services_manage_owner"
  ON public.services FOR ALL
  USING (owner_id = auth.uid() OR public.is_admin())
  WITH CHECK (owner_id = auth.uid() OR public.is_admin());

CREATE POLICY "service_offerings_manage_owner"
  ON public.service_offerings FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.services sv
      WHERE sv.id = service_offerings.service_id AND sv.owner_id = auth.uid()
    )
    OR public.is_admin()
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.services sv
      WHERE sv.id = service_offerings.service_id AND sv.owner_id = auth.uid()
    )
    OR public.is_admin()
  );

-- ----- orders -----
CREATE POLICY "orders_select_own_or_store"
  ON public.orders FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.stores s
      WHERE s.id = orders.store_id AND s.owner_id = auth.uid()
    )
    OR public.is_admin()
  );

CREATE POLICY "orders_insert_own"
  ON public.orders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "orders_update_own_or_store"
  ON public.orders FOR UPDATE
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.stores s
      WHERE s.id = orders.store_id AND s.owner_id = auth.uid()
    )
    OR public.is_admin()
  );

-- ----- order_items -----
CREATE POLICY "order_items_select_via_order"
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id
        AND (
          o.user_id = auth.uid()
          OR EXISTS (
            SELECT 1 FROM public.stores s
            WHERE s.id = o.store_id AND s.owner_id = auth.uid()
          )
          OR public.is_admin()
        )
    )
  );

CREATE POLICY "order_items_insert_via_order"
  ON public.order_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id AND o.user_id = auth.uid()
    )
  );

-- ----- reservations -----
CREATE POLICY "reservations_select_own_or_store"
  ON public.reservations FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.stores s
      WHERE s.id = reservations.store_id AND s.owner_id = auth.uid()
    )
    OR public.is_admin()
  );

CREATE POLICY "reservations_insert_own"
  ON public.reservations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "reservations_update_own_or_store"
  ON public.reservations FOR UPDATE
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.stores s
      WHERE s.id = reservations.store_id AND s.owner_id = auth.uid()
    )
    OR public.is_admin()
  );

CREATE POLICY "reservations_delete_own"
  ON public.reservations FOR DELETE
  USING (auth.uid() = user_id OR public.is_admin());

-- ----- appointments -----
CREATE POLICY "appointments_select_own_or_service"
  ON public.appointments FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.services sv
      WHERE sv.id = appointments.service_id AND sv.owner_id = auth.uid()
    )
    OR public.is_admin()
  );

CREATE POLICY "appointments_insert_own"
  ON public.appointments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "appointments_update_own_or_service"
  ON public.appointments FOR UPDATE
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.services sv
      WHERE sv.id = appointments.service_id AND sv.owner_id = auth.uid()
    )
    OR public.is_admin()
  );

CREATE POLICY "appointments_delete_own"
  ON public.appointments FOR DELETE
  USING (auth.uid() = user_id OR public.is_admin());

-- ----- favorites -----
CREATE POLICY "favorites_select_own"
  ON public.favorites FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "favorites_insert_own"
  ON public.favorites FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "favorites_delete_own"
  ON public.favorites FOR DELETE
  USING (auth.uid() = user_id);

-- ----- reviews -----
CREATE POLICY "reviews_select_public"
  ON public.reviews FOR SELECT
  USING (TRUE);

CREATE POLICY "reviews_insert_own"
  ON public.reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "reviews_update_own"
  ON public.reviews FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "reviews_delete_own"
  ON public.reviews FOR DELETE
  USING (auth.uid() = user_id OR public.is_admin());

-- =============================================================================
-- GRANTS (authenticated + anon read catalog via RLS)
-- =============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
