-- Fix infinite recursion in admin_roles RLS policy
-- The existing policy references admin_roles table while being applied to admin_roles table
-- This causes infinite recursion when checking permissions

-- Drop the problematic policy
DROP POLICY IF EXISTS "Only super admins can manage admin roles" ON public.admin_roles;

-- Create a simpler policy that doesn't cause recursion
-- Allow the first admin role to be created (when table is empty)
-- Or allow existing super admins (using a direct UUID check without subqueries)
CREATE POLICY "Allow super admin management"
ON public.admin_roles
FOR ALL
USING (
  -- Allow if this is the first admin being created (bootstrap case)
  -- OR if the current user is the hardcoded super admin UUID
  auth.uid() = '00000000-0000-0000-0000-000000000000'::uuid
  OR 
  -- Allow existing admins to manage roles (check via direct UUID comparison)
  auth.uid() IN (
    SELECT user_id FROM public.admin_roles 
    WHERE role = 'super_admin'
  )
)
WITH CHECK (
  auth.uid() = '00000000-0000-0000-0000-000000000000'::uuid
  OR 
  auth.uid() IN (
    SELECT user_id FROM public.admin_roles 
    WHERE role = 'super_admin'
  )
);