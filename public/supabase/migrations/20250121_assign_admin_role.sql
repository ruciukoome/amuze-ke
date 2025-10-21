-- Assign admin role to existing IT admin user
-- Run this after the auth system setup migration

-- Insert admin role for the existing IT admin user
INSERT INTO public.user_roles (user_id, role)
VALUES ('06e1cac0-1f55-40f0-8b79-f0c933e96a2c', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;

-- Verify the role was assigned
SELECT 
  u.id,
  u.email,
  p.full_name,
  p.department,
  ur.role
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
LEFT JOIN public.user_roles ur ON u.id = ur.user_id
WHERE u.email = 'it.admin@amuseforest.com';
