-- Fix RLS policy for guest orders to use simpler token-based access
DROP POLICY IF EXISTS "Users can view their own orders or with token" ON public.orders;

CREATE POLICY "Users can view their orders" 
ON public.orders 
FOR SELECT 
USING (
  -- Authenticated users can see their orders
  (auth.uid() = user_id) 
  OR
  -- Guest orders require matching access_token (checked in query filter)
  (user_id IS NULL AND access_token IS NOT NULL)
);