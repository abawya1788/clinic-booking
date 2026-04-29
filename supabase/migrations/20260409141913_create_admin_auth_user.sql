
/*
  # Create Admin User in Auth and Users Table

  Creates the admin account in both auth.users and public.users tables.
  Email: k772335513@gmail.com
  Name: عدنان صغير داحش الصعفاني
  Role: admin
*/

DO $$
DECLARE
  new_user_id uuid := gen_random_uuid();
BEGIN
  -- Insert into auth.users
  INSERT INTO auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    aud,
    role,
    created_at,
    updated_at
  ) VALUES (
    new_user_id,
    '00000000-0000-0000-0000-000000000000',
    'k772335513@gmail.com',
    crypt('k770285440kyD', gen_salt('bf')),
    now(),
    '{"provider": "email", "providers": ["email"]}',
    '{"name": "عدنان صغير داحش الصعفاني"}',
    'authenticated',
    'authenticated',
    now(),
    now()
  );

  -- Insert into auth.identities
  INSERT INTO auth.identities (
    id,
    user_id,
    provider_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  ) VALUES (
    gen_random_uuid(),
    new_user_id,
    'k772335513@gmail.com',
    jsonb_build_object('sub', new_user_id::text, 'email', 'k772335513@gmail.com'),
    'email',
    now(),
    now(),
    now()
  );

  -- Delete old admin user in public.users and insert new one with matching auth id
  DELETE FROM public.users WHERE role = 'admin';

  INSERT INTO public.users (
    id,
    email,
    name,
    role,
    is_active,
    email_verified_at,
    created_at,
    updated_at
  ) VALUES (
    new_user_id,
    'k772335513@gmail.com',
    'عدنان صغير داحش الصعفاني',
    'admin',
    true,
    now(),
    now(),
    now()
  );
END $$;
