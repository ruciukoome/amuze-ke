-- Add new camp types to camp_registrations check constraint
-- Drop the existing constraint
ALTER TABLE public.camp_registrations 
DROP CONSTRAINT IF EXISTS camp_registrations_camp_type_check;

-- Add new constraint with additional camp types
ALTER TABLE public.camp_registrations
ADD CONSTRAINT camp_registrations_camp_type_check 
CHECK (camp_type IN (
  'easter',
  'summer', 
  'end-year',
  'mid-term-1',
  'mid-term-2', 
  'mid-term-3',
  'mid-term-october',
  'mid-term-feb-march',
  'day-camps'
));
