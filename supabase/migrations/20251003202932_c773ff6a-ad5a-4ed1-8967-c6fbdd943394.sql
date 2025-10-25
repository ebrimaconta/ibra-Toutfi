-- Auto-add ibra.diouf@toutfix.com as super admin when they sign up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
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
  
  -- Auto-approve merchants for demo purposes
  IF (NEW.raw_user_meta_data ->> 'is_merchant')::boolean = true THEN
    UPDATE public.profiles 
    SET merchant_approved = true 
    WHERE user_id = NEW.id;
  END IF;
  
  -- Auto-add ibra.diouf@toutfix.com as super admin
  IF NEW.email = 'ibra.diouf@toutfix.com' THEN
    INSERT INTO public.admin_roles (user_id, role)
    VALUES (NEW.id, 'super_admin');
  END IF;
  
  RETURN NEW;
END;
$$;