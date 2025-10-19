-- The app_role enum and tables already exist from the marketing system setup
-- This migration only needs to set up the IT admin user

-- Ensure RLS is enabled (in case it's not already)
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS policies and triggers already exist from the marketing system migration
-- No need to recreate them

-- Create IT Department Admin User
-- Email: it.admin@amuseforest.com
-- Password: ITAdmin2024!
DO $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Insert admin user
  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    gen_random_uuid(),
    'authenticated',
    'authenticated',
    'it.admin@amuseforest.com',
    crypt('ITAdmin2024!', gen_salt('bf')),
    now(),
    jsonb_build_object('full_name', 'IT Admin', 'department', 'IT Department'),
    now(),
    now(),
    '',
    ''
  )
  RETURNING id INTO v_user_id;

  -- Assign admin role (the trigger will create the profile automatically)
  INSERT INTO public.user_roles (user_id, role)
  VALUES (v_user_id, 'admin');

EXCEPTION WHEN unique_violation THEN
  -- User already exists, do nothing
  NULL;
END $$;
