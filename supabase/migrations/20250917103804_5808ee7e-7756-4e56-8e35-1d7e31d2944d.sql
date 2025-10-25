-- First, let's check and update the admin_role_type enum to include super_admin
ALTER TYPE public.admin_role_type ADD VALUE IF NOT EXISTS 'super_admin';

-- Now create the super admin user
INSERT INTO public.admin_roles (user_id, role) 
VALUES ('00000000-0000-0000-0000-000000000000', 'super_admin')
ON CONFLICT (user_id, role) DO NOTHING;

-- Create sample categories for the marketplace
INSERT INTO public.categories (name, description, is_active) VALUES
('Electronics', 'Electronic devices and accessories', true),
('Home & Garden', 'Home improvement and garden supplies', true),
('Clothing & Fashion', 'Apparel and fashion accessories', true),
('Sports & Recreation', 'Sports equipment and recreational items', true),
('Books & Media', 'Books, movies, music and digital media', true),
('Health & Beauty', 'Health products and beauty items', true),
('Automotive', 'Car parts and automotive accessories', true),
('Tools & Hardware', 'Tools and hardware supplies', true)
ON CONFLICT (name) DO NOTHING;

-- Create sample delivery options
INSERT INTO public.delivery_options (name, description, type, price, is_active) VALUES
('Standard Delivery', '3-5 business days', 'standard', 4.99, true),
('Express Delivery', 'Next business day', 'express', 9.99, true),
('Same Day Delivery', 'Delivery within 4 hours (London only)', 'same_day', 15.99, true),
('Free Delivery', 'Free delivery on orders over £50', 'free', 0.00, true),
('Click & Collect', 'Collect from our partner locations', 'pickup', 0.00, true)
ON CONFLICT (name) DO NOTHING;