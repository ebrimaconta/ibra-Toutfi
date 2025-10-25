-- Fix profiles_pii_exposure: Restrict merchant profile visibility
-- Drop the overly permissive policy that exposes PII
DROP POLICY IF EXISTS "Anyone can view approved merchant profiles" ON profiles;

-- Create a restricted view for public merchant information
CREATE OR REPLACE VIEW public.public_merchant_profiles AS
SELECT 
  id,
  user_id,
  business_name,
  city,
  country,
  merchant_approved,
  is_merchant,
  created_at
FROM profiles
WHERE is_merchant = true AND merchant_approved = true;

-- Grant access to the view
GRANT SELECT ON public.public_merchant_profiles TO anon, authenticated;

-- Create a new restricted policy for direct table access
CREATE POLICY "Public can view limited merchant info"
ON profiles FOR SELECT
USING (
  is_merchant = true 
  AND merchant_approved = true
  AND (
    -- Only allow access to safe columns via RLS
    -- Full profile access still available to owner and admins via existing policies
    auth.uid() = user_id 
    OR EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid())
  )
);