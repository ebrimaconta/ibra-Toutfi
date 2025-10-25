-- Update the handle_new_user function to support merchant registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (
    user_id, 
    full_name, 
    email,
    business_name,
    phone,
    whatsapp,
    is_merchant
  )
  VALUES (
    NEW.id, 
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.email,
    NEW.raw_user_meta_data ->> 'business_name',
    NEW.raw_user_meta_data ->> 'phone',
    NEW.raw_user_meta_data ->> 'whatsapp',
    COALESCE((NEW.raw_user_meta_data ->> 'is_merchant')::boolean, false)
  );
  
  -- Auto-approve merchants for demo purposes (remove this in production)
  IF (NEW.raw_user_meta_data ->> 'is_merchant')::boolean = true THEN
    UPDATE public.profiles 
    SET merchant_approved = true 
    WHERE user_id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$;