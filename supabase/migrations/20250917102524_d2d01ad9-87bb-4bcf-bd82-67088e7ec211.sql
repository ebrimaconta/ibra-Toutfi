-- Fix the security warning by updating the function with proper search_path
CREATE OR REPLACE FUNCTION public.auto_approve_merchant(user_uuid UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles 
  SET merchant_approved = true 
  WHERE user_id = user_uuid AND is_merchant = true;
END;
$$;