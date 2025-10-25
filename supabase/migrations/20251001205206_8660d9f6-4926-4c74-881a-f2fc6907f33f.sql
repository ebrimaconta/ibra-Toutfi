-- Add user_id column to orders table to link orders to authenticated users
-- Nullable to support guest checkouts
ALTER TABLE public.orders 
ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

-- Create index for performance
CREATE INDEX idx_orders_user_id ON public.orders(user_id);

-- Add RLS policy for authenticated users to view their own orders
CREATE POLICY "Users can view their own orders" 
ON public.orders 
FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);

-- Add RLS policy for users to update their own pending orders (e.g., cancel)
CREATE POLICY "Users can update their own pending orders" 
ON public.orders 
FOR UPDATE 
TO authenticated
USING (auth.uid() = user_id AND status = 'pending')
WITH CHECK (auth.uid() = user_id);

-- Update the insert policy to set user_id for authenticated users
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;

CREATE POLICY "Anyone can create orders" 
ON public.orders 
FOR INSERT 
WITH CHECK (
  -- If authenticated, must set their own user_id
  -- If not authenticated (guest), user_id must be null
  (auth.uid() IS NULL AND user_id IS NULL) OR 
  (auth.uid() IS NOT NULL AND auth.uid() = user_id)
);