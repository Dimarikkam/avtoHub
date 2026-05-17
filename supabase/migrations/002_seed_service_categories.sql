-- Seed service categories (idempotent)
INSERT INTO public.service_categories (name, slug, icon, sort_order)
VALUES
  ('Техобслуживание', 'maintenance', 'Wrench', 1),
  ('Ремонт двигателя', 'engine', 'Cog', 2),
  ('Подвеска', 'suspension', 'Car', 3),
  ('Тормоза', 'brakes', 'CircleStop', 4),
  ('Покраска', 'paint', 'Paintbrush', 5),
  ('Пескоструй', 'sandblast', 'Wind', 6),
  ('Полировка', 'polish', 'Sparkles', 7),
  ('Детейлинг', 'detailing', 'Gem', 8),
  ('Диагностика', 'diagnostics', 'Stethoscope', 9)
ON CONFLICT (slug) DO NOTHING;
