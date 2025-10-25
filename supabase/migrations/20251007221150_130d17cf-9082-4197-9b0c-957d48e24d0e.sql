-- Fix infinite recursion in RLS policies by creating security definer functions

-- Function to check if user is a merchant for a specific order
CREATE OR REPLACE FUNCTION public.is_merchant_for_order(order_uuid uuid, user_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM order_items oi
    JOIN products p ON p.id = oi.product_id
    JOIN profiles prof ON prof.user_id = p.merchant_id
    WHERE oi.order_id = order_uuid
      AND prof.user_id = user_uuid
      AND prof.is_merchant = true
      AND prof.merchant_approved = true
  );
$$;

-- Function to check if user is a merchant for a specific order item
CREATE OR REPLACE FUNCTION public.is_merchant_for_order_item(item_uuid uuid, user_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM order_items oi
    JOIN products p ON p.id = oi.product_id
    JOIN profiles prof ON prof.user_id = p.merchant_id
    WHERE oi.id = item_uuid
      AND prof.user_id = user_uuid
      AND prof.is_merchant = true
      AND prof.merchant_approved = true
  );
$$;

-- Drop existing merchant policies that cause recursion
DROP POLICY IF EXISTS "Merchants can view orders for their products" ON orders;
DROP POLICY IF EXISTS "Merchants can update order status" ON orders;
DROP POLICY IF EXISTS "Merchants can view their product order items" ON order_items;

-- Recreate policies using security definer functions
CREATE POLICY "Merchants can view orders for their products"
ON orders
FOR SELECT
TO authenticated
USING (is_merchant_for_order(id, auth.uid()));

CREATE POLICY "Merchants can update order status"
ON orders
FOR UPDATE
TO authenticated
USING (is_merchant_for_order(id, auth.uid()))
WITH CHECK (is_merchant_for_order(id, auth.uid()));

CREATE POLICY "Merchants can view their product order items"
ON order_items
FOR SELECT
TO authenticated
USING (is_merchant_for_order_item(id, auth.uid()));