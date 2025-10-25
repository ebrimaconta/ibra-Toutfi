-- Add merchant_id to products table to link products to merchants
ALTER TABLE public.products 
ADD COLUMN merchant_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE;

-- Update existing products to belong to a demo merchant (we'll create one)
-- First, let's create a demo merchant profile
INSERT INTO public.profiles (user_id, full_name, email, business_name, is_merchant, merchant_approved) 
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'Demo Merchant', 'demo@toutfix.com', 'ToutFix Direct Supply', true, true);

-- Update all existing products to belong to this demo merchant
UPDATE public.products 
SET merchant_id = '11111111-1111-1111-1111-111111111111' 
WHERE merchant_id IS NULL;

-- Create some additional merchant profiles
INSERT INTO public.profiles (user_id, full_name, email, business_name, is_merchant, merchant_approved) 
VALUES 
  ('22222222-2222-2222-2222-222222222222', 'Sarah Wilson', 'sarah@buildersupply.com', 'Wilson Builder Supply', true, true),
  ('33333333-3333-3333-3333-333333333333', 'Mike Chen', 'mike@toolsexpress.com', 'Tools Express Ltd', true, true),
  ('44444444-4444-4444-4444-444444444444', 'Emma Davis', 'emma@gardenworld.com', 'Garden World Pro', true, true),
  ('55555555-5555-5555-5555-555555555555', 'James Smith', 'james@electricalsolutions.com', 'Electrical Solutions UK', true, true);

-- Add more diverse products from different merchants
INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active, merchant_id) 
SELECT 'Premium Kitchen Island', 'Solid wood kitchen island with granite worktop and storage', 1299.99, 3, c.id, 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500', true, '22222222-2222-2222-2222-222222222222'
FROM public.categories c WHERE c.name = 'Kitchen' AND c.parent_id IS NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active, merchant_id) 
SELECT 'Professional Tile Cutter', 'Heavy-duty electric tile cutter with diamond blade', 189.99, 8, c.id, 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?w=500', true, '33333333-3333-3333-3333-333333333333'
FROM public.categories c WHERE c.name = 'Power Tools' AND c.parent_id IS NOT NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active, merchant_id) 
SELECT 'Angle Grinder 125mm', '800W angle grinder with safety guard and diamond disc', 49.99, 25, c.id, 'https://images.unsplash.com/photo-1504148455328-d24b4ee7d90b?w=500', true, '33333333-3333-3333-3333-333333333333'
FROM public.categories c WHERE c.name = 'Power Tools' AND c.parent_id IS NOT NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active, merchant_id) 
SELECT 'Garden Shed 8x6ft', 'Pressure treated timber garden shed with apex roof', 899.99, 2, c.id, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500', true, '44444444-4444-4444-4444-444444444444'
FROM public.categories c WHERE c.name = 'Garden Buildings' AND c.parent_id IS NOT NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active, merchant_id) 
SELECT 'Patio Heater Gas', 'Stainless steel patio heater with wheels and safety features', 199.99, 12, c.id, 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=500', true, '44444444-4444-4444-4444-444444444444'
FROM public.categories c WHERE c.name = 'Outdoor Furniture' AND c.parent_id IS NOT NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active, merchant_id) 
SELECT 'LED Spotlight 50W', 'Energy efficient LED floodlight with PIR sensor', 79.99, 30, c.id, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500', true, '55555555-5555-5555-5555-555555555555'
FROM public.categories c WHERE c.name = 'Electrical & Lighting' AND c.parent_id IS NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active, merchant_id) 
SELECT 'Extension Lead 20m', 'Heavy duty outdoor extension lead with IP44 rating', 34.99, 18, c.id, 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?w=500', true, '55555555-5555-5555-5555-555555555555'
FROM public.categories c WHERE c.name = 'Electrical & Lighting' AND c.parent_id IS NULL;

-- Update products query to include merchant info
-- Add index for better performance
CREATE INDEX idx_products_merchant_id ON public.products(merchant_id);

-- Update RLS policies for products to allow merchants to manage their own products
CREATE POLICY "Merchants can manage their own products" 
ON public.products 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.user_id = auth.uid() 
    AND p.is_merchant = true 
    AND p.merchant_approved = true
    AND p.user_id = products.merchant_id
  )
);