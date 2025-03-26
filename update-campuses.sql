-- Add new columns to campuses table if they don't exist
DO $$ 
BEGIN
  -- Add ville column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'campuses' AND column_name = 'ville'
  ) THEN
    ALTER TABLE public.campuses ADD COLUMN ville TEXT;
  END IF;

  -- Add location column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'campuses' AND column_name = 'location'
  ) THEN
    ALTER TABLE public.campuses ADD COLUMN location TEXT;
  END IF;

  -- Add phone column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'campuses' AND column_name = 'phone'
  ) THEN
    ALTER TABLE public.campuses ADD COLUMN phone TEXT;
  END IF;
END $$;

-- Update existing campuses with sample data if they don't have values
UPDATE public.campuses
SET 
  ville = CASE 
    WHEN ville IS NULL THEN 
      CASE name
        WHEN 'Campus A' THEN 'Casablanca'
        WHEN 'Campus B' THEN 'Rabat'
        WHEN 'Campus C' THEN 'Marrakech'
        ELSE ville
      END
    ELSE ville
  END,
  location = CASE 
    WHEN location IS NULL THEN 
      CASE name
        WHEN 'Campus A' THEN 'Rue Mohammed El Jazouli'
        WHEN 'Campus B' THEN 'Avenue Hassan II'
        WHEN 'Campus C' THEN 'Boulevard Mohammed VI'
        ELSE location
      END
    ELSE location
  END,
  phone = CASE 
    WHEN phone IS NULL THEN 
      CASE name
        WHEN 'Campus A' THEN '+212 522-000000'
        WHEN 'Campus B' THEN '+212 537-000000'
        WHEN 'Campus C' THEN '+212 524-000000'
        ELSE phone
      END
    ELSE phone
  END; 