-- Add SELECT policy to admin_roles table
-- Only super admins can view who has admin roles
-- This prevents privilege escalation and enumeration attacks

CREATE POLICY "Only super admins can view admin roles"
ON public.admin_roles
FOR SELECT
TO authenticated
USING (is_super_admin(auth.uid()));