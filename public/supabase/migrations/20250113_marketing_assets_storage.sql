-- Create marketing-assets storage bucket for image uploads
-- Run this migration in Supabase SQL Editor

-- Create the storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('marketing-assets', 'marketing-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on storage.objects (should already be enabled, but just in case)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public can view marketing assets" ON storage.objects;
DROP POLICY IF EXISTS "Marketing users can upload assets" ON storage.objects;
DROP POLICY IF EXISTS "Marketing users can update assets" ON storage.objects;
DROP POLICY IF EXISTS "Marketing users can delete assets" ON storage.objects;

-- Policy: Anyone can view marketing assets
CREATE POLICY "Public can view marketing assets"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'marketing-assets');

-- Policy: Marketing, Admin, and CEO users can upload assets
CREATE POLICY "Marketing users can upload assets"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'marketing-assets' 
  AND (
    public.has_role(auth.uid(), 'marketing'::app_role) 
    OR public.has_role(auth.uid(), 'admin'::app_role)
    OR public.has_role(auth.uid(), 'ceo'::app_role)
  )
);

-- Policy: Marketing, Admin, and CEO users can update assets
CREATE POLICY "Marketing users can update assets"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'marketing-assets' 
  AND (
    public.has_role(auth.uid(), 'marketing'::app_role) 
    OR public.has_role(auth.uid(), 'admin'::app_role)
    OR public.has_role(auth.uid(), 'ceo'::app_role)
  )
);

-- Policy: Marketing, Admin, and CEO users can delete assets
CREATE POLICY "Marketing users can delete assets"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'marketing-assets' 
  AND (
    public.has_role(auth.uid(), 'marketing'::app_role) 
    OR public.has_role(auth.uid(), 'admin'::app_role)
    OR public.has_role(auth.uid(), 'ceo'::app_role)
  )
);

-- Verify policies were created
SELECT schemaname, tablename, policyname, cmd, qual 
FROM pg_policies 
WHERE tablename = 'objects' 
AND policyname LIKE '%marketing%';
