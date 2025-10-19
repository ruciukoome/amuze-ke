-- Enable pgcrypto extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Delete existing IT admin user if exists (to start fresh)
DO $$
DECLARE
  v_existing_user_id uuid;
BEGIN
  -- Find existing user
  SELECT id INTO v_existing_user_id
  FROM auth.users
  WHERE email = 'it.admin@amuseforest.com';
  
  -- Delete if exists
  IF v_existing_user_id IS NOT NULL THEN
    DELETE FROM auth.users WHERE id = v_existing_user_id;
    RAISE NOTICE 'Deleted existing IT admin user';
  END IF;
END $$;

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
  
  RAISE NOTICE 'Successfully created IT admin user with ID: %', v_user_id;
END $$;
