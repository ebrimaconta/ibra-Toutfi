-- Fix the remaining recursion issue by using a security definer function
-- Drop the current policy that still has potential recursion
DROP POLICY IF EXISTS "Allow super admin management" ON public.admin_roles;

-- Create a security definer function to check if user is super admin
CREATE OR REPLACE FUNCTION public.is_super_admin(user_uuid uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_roles 
    WHERE user_id = user_uuid AND role = 'super_admin'
  );
$$;

-- Create a new policy using the security definer function
CREATE POLICY "Super admins can manage admin roles"
ON public.admin_roles
FOR ALL
USING (
  -- Allow the hardcoded super admin UUID (bootstrap case)
  auth.uid() = '00000000-0000-0000-0000-000000000000'::uuid
  OR 
  -- Use security definer function to avoid recursion
  public.is_super_admin(auth.uid())
)
WITH CHECK (
  auth.uid() = '00000000-0000-0000-0000-000000000000'::uuid
  OR 
  public.is_super_admin(auth.uid())
);