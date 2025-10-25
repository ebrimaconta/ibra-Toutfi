-- Fix the security definer view issue
-- Make the view use security_invoker instead of security_definer
ALTER VIEW public.public_merchant_profiles SET (security_invoker = true);