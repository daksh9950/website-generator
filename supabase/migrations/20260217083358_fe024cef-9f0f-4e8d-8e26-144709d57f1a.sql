
-- Create vendors table to store generated micro websites
CREATE TABLE public.vendors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_name TEXT NOT NULL DEFAULT 'My Shop',
  menu_image_url TEXT,
  extracted_text TEXT,
  structured_data JSONB,
  generated_html TEXT,
  slug TEXT UNIQUE NOT NULL,
  whatsapp_number TEXT,
  phone_number TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS (public read for generated sites, no auth required for this MVP)
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;

-- Anyone can read vendor sites (they're public micro websites)
CREATE POLICY "Vendor sites are publicly readable"
  ON public.vendors FOR SELECT
  USING (true);

-- Anyone can insert (no auth for MVP - street vendors just upload)
CREATE POLICY "Anyone can create a vendor site"
  ON public.vendors FOR INSERT
  WITH CHECK (true);

-- Anyone can update their own site by id
CREATE POLICY "Anyone can update vendor sites"
  ON public.vendors FOR UPDATE
  USING (true);

-- Create storage bucket for menu images
INSERT INTO storage.buckets (id, name, public) VALUES ('menu-images', 'menu-images', true);

-- Storage policies
CREATE POLICY "Anyone can upload menu images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'menu-images');

CREATE POLICY "Menu images are publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'menu-images');

-- Updated at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_vendors_updated_at
  BEFORE UPDATE ON public.vendors
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
