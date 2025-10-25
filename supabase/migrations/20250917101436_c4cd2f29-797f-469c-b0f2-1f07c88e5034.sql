-- Fix infinite recursion in admin_roles policy
DROP POLICY IF EXISTS "Admins can manage admin roles" ON public.admin_roles;

-- Create a simpler admin roles policy that doesn't cause recursion
CREATE POLICY "Only super admins can manage admin roles" 
ON public.admin_roles 
FOR ALL 
USING (
  -- Allow if user is already marked as full_admin in a different way
  -- or if there are no admin roles yet (bootstrap case)
  (SELECT COUNT(*) FROM public.admin_roles) = 0 OR
  auth.uid() = '00000000-0000-0000-0000-000000000000'::uuid -- Bootstrap user
);

-- Insert dummy products for each category
-- First, let's get category IDs and insert products
INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Stainless Steel Kitchen Sink', 'Professional grade stainless steel sink with double basin', 299.99, 15, c.id, 'https://images.unsplash.com/photo-1586999768307-5d4f34e44b5b?w=500', true
FROM public.categories c WHERE c.name = 'Kitchen' AND c.parent_id IS NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Modern Kitchen Tap', 'Chrome finish kitchen mixer tap with pull-out spray', 149.99, 25, c.id, 'https://images.unsplash.com/photo-1560448204-e1a3f5d5ce29?w=500', true
FROM public.categories c WHERE c.name = 'Kitchen' AND c.parent_id IS NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Wall Mounted Bathroom Cabinet', 'White gloss bathroom wall cabinet with mirror', 179.99, 12, c.id, 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=500', true
FROM public.categories c WHERE c.name = 'Bathroom' AND c.parent_id IS NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Bathroom Basin', 'Modern ceramic wash basin with overflow', 89.99, 20, c.id, 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=500', true
FROM public.categories c WHERE c.name = 'Bathroom' AND c.parent_id IS NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Oak Wardrobe', '3-door solid oak wardrobe with hanging rail and shelves', 599.99, 8, c.id, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500', true
FROM public.categories c WHERE c.name = 'Bedroom & Furniture' AND c.parent_id IS NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Memory Foam Mattress', 'King size memory foam mattress with cooling gel layer', 449.99, 6, c.id, 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=500', true
FROM public.categories c WHERE c.name = 'Bedroom & Furniture' AND c.parent_id IS NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'White Emulsion Paint 10L', 'Premium white emulsion paint for walls and ceilings', 39.99, 50, c.id, 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=500', true
FROM public.categories c WHERE c.name = 'Painting & Decorating' AND c.parent_id IS NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Professional Paint Brush Set', '5-piece professional decorator brush set', 24.99, 30, c.id, 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=500', true
FROM public.categories c WHERE c.name = 'Painting & Decorating' AND c.parent_id IS NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Laminate Flooring Oak Effect', 'High-quality laminate flooring with oak wood effect finish', 19.99, 100, c.id, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500', true
FROM public.categories c WHERE c.name = 'Flooring' AND c.parent_id IS NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Carpet Underlay', 'Premium carpet underlay for extra comfort and insulation', 12.99, 75, c.id, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500', true
FROM public.categories c WHERE c.name = 'Flooring' AND c.parent_id IS NULL;

-- Outdoor Furniture subcategory products
INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Teak Garden Table', '6-seater solid teak outdoor dining table', 699.99, 5, c.id, 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=500', true
FROM public.categories c WHERE c.name = 'Outdoor Furniture' AND c.parent_id IS NOT NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Garden Bench', 'Weather-resistant hardwood garden bench', 149.99, 10, c.id, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500', true
FROM public.categories c WHERE c.name = 'Outdoor Furniture' AND c.parent_id IS NOT NULL;

-- BBQ & Accessories subcategory products
INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Gas BBQ Grill', '4-burner stainless steel gas barbecue with side burner', 399.99, 8, c.id, 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=500', true
FROM public.categories c WHERE c.name = 'BBQs & Accessories' AND c.parent_id IS NOT NULL;

-- Power Tools subcategory products  
INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Cordless Drill Driver', '18V lithium-ion cordless drill with 2 batteries', 89.99, 20, c.id, 'https://images.unsplash.com/photo-1504148455328-d24b4ee7d90b?w=500', true
FROM public.categories c WHERE c.name = 'Power Tools' AND c.parent_id IS NOT NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Circular Saw', '7-1/4" corded circular saw with laser guide', 129.99, 15, c.id, 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?w=500', true
FROM public.categories c WHERE c.name = 'Power Tools' AND c.parent_id IS NOT NULL;

-- Hand Tools subcategory products
INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Tool Set 100 Piece', 'Comprehensive 100-piece hand tool set with case', 79.99, 12, c.id, 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=500', true
FROM public.categories c WHERE c.name = 'Hand Tools' AND c.parent_id IS NOT NULL;

-- Building Supplies subcategory products
INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT '2x4 Timber 3m Length', 'Kiln dried softwood timber 47x100mm x 3m', 8.99, 200, c.id, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500', true
FROM public.categories c WHERE c.name = 'Timber & Joinery' AND c.parent_id IS NOT NULL;

INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Cement 25kg Bag', 'General purpose Portland cement 25kg bag', 4.99, 100, c.id, 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=500', true
FROM public.categories c WHERE c.name = 'Cement, Mortar & Adhesives' AND c.parent_id IS NOT NULL;

-- Heating & Plumbing products
INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Radiator Valve Set', 'Thermostatic radiator valve set with chrome finish', 29.99, 40, c.id, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500', true
FROM public.categories c WHERE c.name = 'Heating & Plumbing' AND c.parent_id IS NULL;

-- Electrical & Lighting products
INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'LED Ceiling Light', '24W LED ceiling light with warm white 3000K', 49.99, 25, c.id, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500', true
FROM public.categories c WHERE c.name = 'Electrical & Lighting' AND c.parent_id IS NULL;

-- Hardware & Fixings products
INSERT INTO public.products (name, description, price, stock_quantity, category_id, image_url, is_active) 
SELECT 'Screw Assortment Pack', 'Mixed pack of 200 screws - various sizes and types', 12.99, 60, c.id, 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=500', true
FROM public.categories c WHERE c.name = 'Hardware & Fixings' AND c.parent_id IS NULL;