-- Cached products from any source (local DB layer)
CREATE TABLE public.products (
  barcode TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  brand TEXT,
  ingredients TEXT,
  nutrition_grade TEXT,
  category TEXT,
  image_url TEXT,
  nutriments JSONB DEFAULT '{}'::jsonb,
  source TEXT NOT NULL DEFAULT 'openfoodfacts',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Public read (cache is shared knowledge)
CREATE POLICY "Anyone can view cached products"
  ON public.products FOR SELECT
  USING (true);

-- Only edge functions (service role) write — no client write policies

-- User-submitted product data, awaiting review
CREATE TABLE public.product_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barcode TEXT NOT NULL,
  name TEXT NOT NULL,
  brand TEXT,
  ingredients TEXT,
  category TEXT,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  submitted_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT barcode_format CHECK (barcode ~ '^[0-9]{6,14}$'),
  CONSTRAINT status_valid CHECK (status IN ('pending','approved','rejected'))
);

ALTER TABLE public.product_contributions ENABLE ROW LEVEL SECURITY;

-- Anyone (incl. anonymous) can submit a contribution
CREATE POLICY "Anyone can submit contributions"
  ON public.product_contributions FOR INSERT
  WITH CHECK (true);

-- Submitter can view their own; others hidden until admin tooling is added
CREATE POLICY "Users can view their own contributions"
  ON public.product_contributions FOR SELECT
  USING (submitted_by IS NULL OR auth.uid() = submitted_by);

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

CREATE TRIGGER products_set_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE INDEX idx_contributions_status ON public.product_contributions(status);
CREATE INDEX idx_contributions_barcode ON public.product_contributions(barcode);