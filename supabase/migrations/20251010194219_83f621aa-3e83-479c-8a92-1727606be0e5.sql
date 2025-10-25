-- Add comprehensive product fields for detailed product listings

-- Basic Information fields
ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS brand TEXT,
ADD COLUMN IF NOT EXISTS sku TEXT,
ADD COLUMN IF NOT EXISTS ean TEXT;

-- Description fields  
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS short_description TEXT,
ADD COLUMN IF NOT EXISTS technical_specs TEXT,
ADD COLUMN IF NOT EXISTS safety_notes TEXT;

-- Pricing & Inventory fields
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS discount_price NUMERIC,
ADD COLUMN IF NOT EXISTS min_order_quantity INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS vat_included BOOLEAN DEFAULT true;

-- Delivery & Collection fields
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS delivery_available BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS delivery_time TEXT,
ADD COLUMN IF NOT EXISTS delivery_fee NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS click_collect_available BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS collection_location TEXT,
ADD COLUMN IF NOT EXISTS handling_time TEXT;

-- Attributes fields
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS material_type TEXT,
ADD COLUMN IF NOT EXISTS finish_color TEXT,
ADD COLUMN IF NOT EXISTS dimensions TEXT,
ADD COLUMN IF NOT EXISTS weight TEXT,
ADD COLUMN IF NOT EXISTS certifications TEXT,
ADD COLUMN IF NOT EXISTS tags TEXT;

-- Compliance & Warranty fields
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS warranty_info TEXT,
ADD COLUMN IF NOT EXISTS return_policy TEXT,
ADD COLUMN IF NOT EXISTS origin_country TEXT;

-- Marketing fields
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS key_features TEXT;

-- Create indexes for commonly queried fields
CREATE INDEX IF NOT EXISTS idx_products_brand ON public.products(brand);
CREATE INDEX IF NOT EXISTS idx_products_sku ON public.products(sku);
CREATE INDEX IF NOT EXISTS idx_products_delivery_available ON public.products(delivery_available);
CREATE INDEX IF NOT EXISTS idx_products_click_collect_available ON public.products(click_collect_available);

-- Add comment explaining the new fields
COMMENT ON COLUMN public.products.brand IS 'Brand or manufacturer name';
COMMENT ON COLUMN public.products.sku IS 'Stock Keeping Unit - internal product code';
COMMENT ON COLUMN public.products.ean IS 'European Article Number - barcode';
COMMENT ON COLUMN public.products.short_description IS 'Brief description for product cards (max 200 chars)';
COMMENT ON COLUMN public.products.technical_specs IS 'Detailed technical specifications';
COMMENT ON COLUMN public.products.safety_notes IS 'Important safety information';
COMMENT ON COLUMN public.products.discount_price IS 'Sale or promotional price';
COMMENT ON COLUMN public.products.min_order_quantity IS 'Minimum quantity per order';
COMMENT ON COLUMN public.products.vat_included IS 'Whether price includes VAT';
COMMENT ON COLUMN public.products.delivery_available IS 'Whether product can be delivered';
COMMENT ON COLUMN public.products.delivery_time IS 'Estimated delivery time';
COMMENT ON COLUMN public.products.delivery_fee IS 'Delivery cost';
COMMENT ON COLUMN public.products.click_collect_available IS 'Whether click & collect is available';
COMMENT ON COLUMN public.products.collection_location IS 'Physical location for collection';
COMMENT ON COLUMN public.products.handling_time IS 'Time to prepare order for dispatch';
COMMENT ON COLUMN public.products.material_type IS 'Primary material (metal, wood, plastic, etc.)';
COMMENT ON COLUMN public.products.finish_color IS 'Finish or color of product';
COMMENT ON COLUMN public.products.dimensions IS 'Physical dimensions (H x W x D)';
COMMENT ON COLUMN public.products.weight IS 'Product weight';
COMMENT ON COLUMN public.products.certifications IS 'Safety certifications (CE, ISO, etc.)';
COMMENT ON COLUMN public.products.tags IS 'Search tags (eco-friendly, heavy-duty, etc.)';
COMMENT ON COLUMN public.products.warranty_info IS 'Warranty details';
COMMENT ON COLUMN public.products.return_policy IS 'Return policy information';
COMMENT ON COLUMN public.products.origin_country IS 'Country of manufacture';
COMMENT ON COLUMN public.products.key_features IS 'Key selling points (bullet points)';