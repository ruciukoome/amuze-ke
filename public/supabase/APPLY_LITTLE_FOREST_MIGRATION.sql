-- ===================================================================
-- MIGRATION: Add 'little-forest' to camp_type enum
-- Run this in Supabase SQL Editor
-- ===================================================================

-- Step 1: Add 'little-forest' to the camp_type enum
DO $$ 
BEGIN
  -- Check if the enum type exists
  IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'camp_type') THEN
    -- Check if 'little-forest' value already exists
    IF NOT EXISTS (
      SELECT 1 FROM pg_enum 
      WHERE enumlabel = 'little-forest' 
      AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'camp_type')
    ) THEN
      -- Add the new enum value
      ALTER TYPE camp_type ADD VALUE 'little-forest';
      RAISE NOTICE 'Successfully added little-forest to camp_type enum';
    ELSE
      RAISE NOTICE 'little-forest already exists in camp_type enum';
    END IF;
  ELSE
    RAISE EXCEPTION 'camp_type enum does not exist';
  END IF;
END $$;

-- Step 2: Verify the change
SELECT enumlabel 
FROM pg_enum 
WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'camp_type')
ORDER BY enumsortorder;

-- Step 3: Add comment for documentation
COMMENT ON TYPE camp_type IS 'Camp types: easter, summer, end-year, day-camps, mid-term-feb-march, mid-term-may-june, mid-term-october, little-forest';
