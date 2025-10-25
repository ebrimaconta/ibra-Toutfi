-- Add merchant_id to products table to link products to merchants
ALTER TABLE public.products 
ADD COLUMN merchant_id UUID REFERENCES public.profiles(user_id) ON DELETE SET NULL;

-- Add index for better performance
CREATE INDEX idx_products_merchant_id ON public.products(merchant_id);

-- Update RLS policies for products to allow merchants to manage their own products
CREATE POLICY "Merchants can manage their own products" 
ON public.products 
FOR ALL 
USING (
  -- Allow if user is admin or if user is the merchant who owns the product
  EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid()) 
  OR 
  EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.user_id = auth.uid() 
    AND p.is_merchant = true 
    AND p.merchant_approved = true
    AND p.user_id = products.merchant_id
  )
);

-- Update profiles RLS to allow merchants to update their business info
CREATE POLICY "Merchants can update business info" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id AND is_merchant = true);

-- Create a function to automatically approve merchants for demo purposes
-- In production, this would be a manual approval process
CREATE OR REPLACE FUNCTION public.auto_approve_merchant(user_uuid UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.profiles 
  SET merchant_approved = true 
  WHERE user_id = user_uuid AND is_merchant = true;
END;
$$;