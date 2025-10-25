-- Create merchant_locations table for multiple Click & Collect locations
CREATE TABLE public.merchant_locations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  merchant_id UUID NOT NULL,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT,
  postcode TEXT,
  phone TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  opening_hours TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT fk_merchant FOREIGN KEY (merchant_id) REFERENCES profiles(user_id) ON DELETE CASCADE
);

-- Enable RLS
ALTER TABLE public.merchant_locations ENABLE ROW LEVEL SECURITY;

-- Anyone can view active locations
CREATE POLICY "Anyone can view active merchant locations" 
ON public.merchant_locations 
FOR SELECT 
USING (is_active = true);

-- Merchants can manage their own locations
CREATE POLICY "Merchants can manage their own locations" 
ON public.merchant_locations 
FOR ALL 
USING (
  auth.uid() = merchant_id AND 
  EXISTS (
    SELECT 1 FROM profiles p 
    WHERE p.user_id = auth.uid() 
    AND p.is_merchant = true 
    AND p.merchant_approved = true
  )
);

-- Admins can manage all locations
CREATE POLICY "Admins can manage all locations" 
ON public.merchant_locations 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM admin_roles 
    WHERE user_id = auth.uid()
  )
);

-- Create trigger for updated_at
CREATE TRIGGER update_merchant_locations_updated_at
BEFORE UPDATE ON public.merchant_locations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add location_id to products table (optional - for linking products to specific locations)
ALTER TABLE public.products 
ADD COLUMN location_id UUID REFERENCES public.merchant_locations(id) ON DELETE SET NULL;