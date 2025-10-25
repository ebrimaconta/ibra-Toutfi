-- Add business registration fields to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS vat_number TEXT,
ADD COLUMN IF NOT EXISTS company_registration_number TEXT,
ADD COLUMN IF NOT EXISTS company_email TEXT;

-- Add comments for documentation
COMMENT ON COLUMN public.profiles.vat_number IS 'VAT/Tax identification number for business';
COMMENT ON COLUMN public.profiles.company_registration_number IS 'Company registration number (Companies House)';
COMMENT ON COLUMN public.profiles.company_email IS 'Official business email address';

-- Update the handle_new_user function to include new business fields
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (
    user_id, 
    full_name, 
    email,
    business_name,
    phone,
    whatsapp,
    is_merchant,
    city,
    country,
    address,
    postcode,
    vat_number,
    company_registration_number,
    company_email
  )
  VALUES (
    NEW.id, 
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.email,
    NEW.raw_user_meta_data ->> 'business_name',
    NEW.raw_user_meta_data ->> 'phone',
    NEW.raw_user_meta_data ->> 'whatsapp',
    COALESCE((NEW.raw_user_meta_data ->> 'is_merchant')::boolean, false),
    NEW.raw_user_meta_data ->> 'city',
    COALESCE(NEW.raw_user_meta_data ->> 'country', 'United Kingdom'),
    NEW.raw_user_meta_data ->> 'address',
    NEW.raw_user_meta_data ->> 'postcode',
    NEW.raw_user_meta_data ->> 'vat_number',
    NEW.raw_user_meta_data ->> 'company_registration_number',
    NEW.raw_user_meta_data ->> 'company_email'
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
    VALUES (NEW.id, 'super_admin')
    ON CONFLICT DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$function$;