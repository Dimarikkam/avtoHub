-- =============================================================================
-- Aggregator refresh + search helpers
-- =============================================================================

CREATE OR REPLACE FUNCTION public.refresh_product_master_stats(p_master_id UUID)
RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
  v_best_price DECIMAL(14, 2);
  v_total_stock INT;
  v_offers_count INT;
BEGIN
  SELECT
    MIN(o.price) FILTER (WHERE o.stock > 0),
    COALESCE(SUM(o.stock), 0),
    COUNT(*)::INT
  INTO v_best_price, v_total_stock, v_offers_count
  FROM public.product_offers o
  WHERE o.master_product_id = p_master_id AND o.is_active = TRUE;

  UPDATE public.product_master
  SET
    best_price = v_best_price,
    total_stock = v_total_stock,
    offers_count = v_offers_count,
    updated_at = NOW()
  WHERE id = p_master_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.upsert_product_offer_from_synced(p_synced_id UUID)
RETURNS UUID
LANGUAGE plpgsql
AS $$
DECLARE
  v_synced public.synced_products%ROWTYPE;
  v_master_id UUID;
  v_canonical TEXT;
  v_offer_id UUID;
  v_store_id UUID;
BEGIN
  SELECT * INTO v_synced FROM public.synced_products WHERE id = p_synced_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'synced_product not found: %', p_synced_id;
  END IF;

  v_canonical := public.build_canonical_key(v_synced.brand, v_synced.article, v_synced.oem_number);

  INSERT INTO public.product_master (
    canonical_key, article, brand, title, description, images, category, oem_number
  )
  VALUES (
    v_canonical,
    v_synced.article,
    v_synced.brand,
    v_synced.title,
    v_synced.description,
    v_synced.images,
    v_synced.category,
    v_synced.oem_number
  )
  ON CONFLICT (canonical_key) DO UPDATE SET
    title = EXCLUDED.title,
    description = COALESCE(EXCLUDED.description, product_master.description),
    images = CASE
      WHEN jsonb_array_length(EXCLUDED.images) > 0 THEN EXCLUDED.images
      ELSE product_master.images
    END,
    category = COALESCE(EXCLUDED.category, product_master.category),
    oem_number = COALESCE(EXCLUDED.oem_number, product_master.oem_number),
    updated_at = NOW()
  RETURNING id INTO v_master_id;

  SELECT id INTO v_store_id
  FROM public.stores
  WHERE company_id = v_synced.company_id AND is_active = TRUE
  LIMIT 1;

  INSERT INTO public.product_offers (
    master_product_id,
    company_id,
    synced_product_id,
    store_id,
    price,
    stock,
    warehouse,
    availability,
    delivery_days
  )
  VALUES (
    v_master_id,
    v_synced.company_id,
    v_synced.id,
    v_store_id,
    v_synced.price,
    v_synced.stock,
    v_synced.warehouse,
    v_synced.availability,
    v_synced.delivery_days
  )
  ON CONFLICT (synced_product_id) DO UPDATE SET
    price = EXCLUDED.price,
    stock = EXCLUDED.stock,
    warehouse = EXCLUDED.warehouse,
    availability = EXCLUDED.availability,
    delivery_days = EXCLUDED.delivery_days,
    store_id = COALESCE(EXCLUDED.store_id, product_offers.store_id),
    is_active = v_synced.is_active,
    updated_at = NOW()
  RETURNING id INTO v_offer_id;

  PERFORM public.refresh_product_master_stats(v_master_id);
  RETURN v_offer_id;
END;
$$;
