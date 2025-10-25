-- Add access token for guest orders security
ALTER TABLE public.orders 
ADD COLUMN access_token TEXT;

-- Create index for faster token lookups
CREATE INDEX idx_orders_access_token ON public.orders(access_token);

-- Update RLS policy for guest order viewing
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;

CREATE POLICY "Users can view their own orders or with token" 
ON public.orders 
FOR SELECT 
USING (
  (auth.uid() = user_id) 
  OR 
  (user_id IS NULL AND access_token IS NOT NULL AND access_token = current_setting('request.headers', true)::json->>'x-order-token')
);

-- Update insert policy to ensure tokens are set for guest orders
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;

CREATE POLICY "Anyone can create orders with proper auth" 
ON public.orders 
FOR INSERT 
WITH CHECK (
  (auth.uid() IS NULL AND user_id IS NULL AND access_token IS NOT NULL) 
  OR 
  (auth.uid() IS NOT NULL AND auth.uid() = user_id)
);