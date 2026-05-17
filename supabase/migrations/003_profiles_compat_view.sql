-- Backward compatibility: old code/SQL referencing `profiles` → `users`
-- Safe to run after 001_initial_schema.sql

CREATE OR REPLACE VIEW public.profiles AS
SELECT
  id,
  email,
  full_name,
  phone,
  avatar_url,
  role,
  created_at,
  updated_at
FROM public.users;

COMMENT ON VIEW public.profiles IS 'Deprecated alias for public.users';

GRANT SELECT ON public.profiles TO anon, authenticated;
