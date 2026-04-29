/*
  # Reset Admin Password

  Updates the admin user's password to a known value using Supabase's
  built-in password hashing function.
*/

UPDATE auth.users
SET 
  encrypted_password = crypt('Admin@123456', gen_salt('bf')),
  updated_at = now()
WHERE email = 'k772335513@gmail.com';
