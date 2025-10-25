-- Add location fields to profiles table for merchant Click & Collect
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS city TEXT,
ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'United Kingdom',
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS postcode TEXT;

-- Add comment for documentation
COMMENT ON COLUMN public.profiles.city IS 'City where merchant has Click & Collect location';
COMMENT ON COLUMN public.profiles.country IS 'Country where merchant operates';
COMMENT ON COLUMN public.profiles.address IS 'Full address for Click & Collect location';
COMMENT ON COLUMN public.profiles.postcode IS 'Postcode for Click & Collect location';