-- Add parent_id to categories table for hierarchical structure
ALTER TABLE public.categories 
ADD COLUMN parent_id UUID REFERENCES public.categories(id) ON DELETE CASCADE;

-- Clear existing categories and products
DELETE FROM public.products;
DELETE FROM public.categories;

-- Insert main categories
INSERT INTO public.categories (id, name, description, parent_id, is_active) VALUES
-- Main categories (no parent)
(gen_random_uuid(), 'Kitchen', 'Kitchen essentials and appliances', NULL, true),
(gen_random_uuid(), 'Bathroom', 'Bathroom fixtures and accessories', NULL, true),
(gen_random_uuid(), 'Bedroom & Furniture', 'Furniture and bedroom essentials', NULL, true),
(gen_random_uuid(), 'Painting & Decorating', 'Paint, brushes, and decorating supplies', NULL, true),
(gen_random_uuid(), 'Flooring', 'Flooring materials and accessories', NULL, true),
(gen_random_uuid(), 'Outdoor & Garden', 'Outdoor and garden products', NULL, true),
(gen_random_uuid(), 'Tools & Equipment', 'Tools and equipment for all needs', NULL, true),
(gen_random_uuid(), 'Building Supplies', 'Construction and building materials', NULL, true),
(gen_random_uuid(), 'Heating & Plumbing', 'Heating and plumbing solutions', NULL, true),
(gen_random_uuid(), 'Electrical & Lighting', 'Electrical components and lighting', NULL, true),
(gen_random_uuid(), 'Hardware & Fixings', 'Screws, bolts, and fixing materials', NULL, true);

-- Get category IDs for subcategories
-- Insert subcategories under Outdoor & Garden
INSERT INTO public.categories (name, description, parent_id, is_active)
SELECT 'Outdoor Furniture', 'Garden and patio furniture', c.id, true
FROM public.categories c WHERE c.name = 'Outdoor & Garden' AND c.parent_id IS NULL;

INSERT INTO public.categories (name, description, parent_id, is_active)
SELECT 'BBQs & Accessories', 'BBQ grills and accessories', c.id, true
FROM public.categories c WHERE c.name = 'Outdoor & Garden' AND c.parent_id IS NULL;

INSERT INTO public.categories (name, description, parent_id, is_active)
SELECT 'Gardening Tools', 'Tools for garden maintenance', c.id, true
FROM public.categories c WHERE c.name = 'Outdoor & Garden' AND c.parent_id IS NULL;

INSERT INTO public.categories (name, description, parent_id, is_active)
SELECT 'Garden Buildings', 'Sheds, greenhouses, summerhouses', c.id, true
FROM public.categories c WHERE c.name = 'Outdoor & Garden' AND c.parent_id IS NULL;

INSERT INTO public.categories (name, description, parent_id, is_active)
SELECT 'Landscaping', 'Fencing, decking, and paving', c.id, true
FROM public.categories c WHERE c.name = 'Outdoor & Garden' AND c.parent_id IS NULL;

INSERT INTO public.categories (name, description, parent_id, is_active)
SELECT 'Leisure & Animal Supplies', 'Pet and leisure products', c.id, true
FROM public.categories c WHERE c.name = 'Outdoor & Garden' AND c.parent_id IS NULL;

-- Insert subcategories under Tools & Equipment
INSERT INTO public.categories (name, description, parent_id, is_active)
SELECT 'Power Tools', 'Electric and battery-powered tools', c.id, true
FROM public.categories c WHERE c.name = 'Tools & Equipment' AND c.parent_id IS NULL;

INSERT INTO public.categories (name, description, parent_id, is_active)
SELECT 'Hand Tools', 'Manual tools and implements', c.id, true
FROM public.categories c WHERE c.name = 'Tools & Equipment' AND c.parent_id IS NULL;

INSERT INTO public.categories (name, description, parent_id, is_active)
SELECT 'Tool Storage', 'Tool boxes and storage solutions', c.id, true
FROM public.categories c WHERE c.name = 'Tools & Equipment' AND c.parent_id IS NULL;

-- Insert subcategories under Building Supplies
INSERT INTO public.categories (name, description, parent_id, is_active)
SELECT 'Timber & Joinery', 'Wood and joinery materials', c.id, true
FROM public.categories c WHERE c.name = 'Building Supplies' AND c.parent_id IS NULL;

INSERT INTO public.categories (name, description, parent_id, is_active)
SELECT 'Insulation & Plaster', 'Insulation and plastering materials', c.id, true
FROM public.categories c WHERE c.name = 'Building Supplies' AND c.parent_id IS NULL;

INSERT INTO public.categories (name, description, parent_id, is_active)
SELECT 'Bricks & Blocks', 'Bricks and building blocks', c.id, true
FROM public.categories c WHERE c.name = 'Building Supplies' AND c.parent_id IS NULL;

INSERT INTO public.categories (name, description, parent_id, is_active)
SELECT 'Cement, Mortar & Adhesives', 'Cement and bonding materials', c.id, true
FROM public.categories c WHERE c.name = 'Building Supplies' AND c.parent_id IS NULL;