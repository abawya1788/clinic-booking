/*
  # Fix Admin Password

  Delete and recreate admin user with correct password hash
  using Supabase's proper bcrypt function.
*/

UPDATE auth.users
SET 
  encrypted_password = crypt('Admin@123456', gen_salt('bf', 10)),
  email_confirmed_at = now(),
  confirmation_sent_at = now(),
  updated_at = now(),
  raw_app_meta_data = '{"provider":"email","providers":["email"]}',
  raw_user_meta_data = '{"name":"Admin"}',
  is_super_admin = false,
  aud = 'authenticated',
  role = 'authenticated'
WHERE email = 'k772335513@gmail.com';
