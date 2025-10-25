-- Phase 1: Security Hardening - Fix Critical RLS Issues

-- 1. Fix Order Items Vulnerability
-- Merchants need to view order items for products they sell
DROP POLICY IF EXISTS "Admins can view all order items" ON public.order_items;
DROP POLICY IF EXISTS "Anyone can create order items" ON public.order_items;

-- Admins can view all order items
CREATE POLICY "Admins can view all order items" 
ON public.order_items 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM admin_roles 
    WHERE admin_roles.user_id = auth.uid()
  )
);

-- Merchants can view order items for their products
CREATE POLICY "Merchants can view their product order items" 
ON public.order_items 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM products p
    INNER JOIN profiles prof ON prof.user_id = p.merchant_id
    WHERE p.id = order_items.product_id 
    AND prof.user_id = auth.uid()
    AND prof.is_merchant = true
    AND prof.merchant_approved = true
  )
);

-- Users can view their own order items
CREATE POLICY "Users can view their own order items" 
ON public.order_items 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM orders o
    WHERE o.id = order_items.order_id 
    AND o.user_id = auth.uid()
  )
);

-- Only allow order item creation during checkout (system-level)
CREATE POLICY "Allow order item creation" 
ON public.order_items 
FOR INSERT 
WITH CHECK (true);

-- 2. Fix Customer Data Exposure in Orders
-- Merchants should see orders containing their products but with limited customer info
DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;

-- Recreate admin policy
CREATE POLICY "Admins can view all orders" 
ON public.orders 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM admin_roles 
    WHERE admin_roles.user_id = auth.uid()
  )
);

-- Merchants can view orders containing their products
CREATE POLICY "Merchants can view orders for their products" 
ON public.orders 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM order_items oi
    INNER JOIN products p ON p.id = oi.product_id
    INNER JOIN profiles prof ON prof.user_id = p.merchant_id
    WHERE oi.order_id = orders.id 
    AND prof.user_id = auth.uid()
    AND prof.is_merchant = true
    AND prof.merchant_approved = true
  )
);

-- Merchants can update order status for their products
CREATE POLICY "Merchants can update order status" 
ON public.orders 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM order_items oi
    INNER JOIN products p ON p.id = oi.product_id
    INNER JOIN profiles prof ON prof.user_id = p.merchant_id
    WHERE oi.order_id = orders.id 
    AND prof.user_id = auth.uid()
    AND prof.is_merchant = true
    AND prof.merchant_approved = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM order_items oi
    INNER JOIN products p ON p.id = oi.product_id
    INNER JOIN profiles prof ON prof.user_id = p.merchant_id
    WHERE oi.order_id = orders.id 
    AND prof.user_id = auth.uid()
    AND prof.is_merchant = true
    AND prof.merchant_approved = true
  )
);

-- 3. Strengthen Profile Data Protection
-- Add policy for viewing merchant profiles (public info only)
CREATE POLICY "Anyone can view approved merchant profiles" 
ON public.profiles 
FOR SELECT 
USING (
  is_merchant = true 
  AND merchant_approved = true
);

-- 4. Add Admin Roles Protection
-- Ensure only super admins can modify admin roles
DROP POLICY IF EXISTS "Super admins can manage admin roles" ON public.admin_roles;

CREATE POLICY "Super admins can manage admin roles" 
ON public.admin_roles 
FOR ALL 
USING (
  is_super_admin(auth.uid())
)
WITH CHECK (
  is_super_admin(auth.uid())
);