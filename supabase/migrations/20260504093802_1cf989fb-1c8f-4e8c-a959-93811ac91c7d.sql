ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS category_type text,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS insights text,
  ADD COLUMN IF NOT EXISTS safety_rating text;