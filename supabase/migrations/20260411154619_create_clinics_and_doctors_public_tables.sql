/*
  # Create clinics and doctors public tables

  ## New Tables

  ### clinics
  - `id` (uuid, primary key)
  - `name` (text) - clinic name
  - `type` (text) - private_clinic / private_hospital / public_hospital
  - `slug` (text, unique) - URL-friendly identifier
  - `address` (text)
  - `phone` (text)
  - `email` (text)
  - `description` (text)
  - `logo` (text) - image URL
  - `subscription_plan` (text)
  - `subscription_end_date` (text)
  - `wallet_balance` (numeric)
  - `is_active` (boolean)
  - `created_at` (timestamptz)

  ### doctors
  - `id` (uuid, primary key)
  - `name` (text)
  - `specialty` (text)
  - `clinic_name` (text)
  - `consultation_fee` (numeric)
  - `patients_count` (integer)
  - `rating` (numeric)
  - `bio` (text)
  - `phone` (text)
  - `email` (text)
  - `avatar` (text)
  - `is_active` (boolean)
  - `created_at` (timestamptz)

  ## Security
  - RLS enabled on both tables
  - Public SELECT for active records
  - Authenticated users can INSERT/UPDATE/DELETE
*/

CREATE TABLE IF NOT EXISTS clinics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  type text DEFAULT 'private_clinic',
  slug text UNIQUE DEFAULT '',
  address text DEFAULT '',
  phone text DEFAULT '',
  email text DEFAULT '',
  description text DEFAULT '',
  logo text DEFAULT '',
  subscription_plan text DEFAULT 'basic',
  subscription_end_date text DEFAULT '',
  wallet_balance numeric DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active clinics"
  ON clinics FOR SELECT
  USING (is_active = true);

CREATE POLICY "Authenticated users can insert clinics"
  ON clinics FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update clinics"
  ON clinics FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete clinics"
  ON clinics FOR DELETE
  TO authenticated
  USING (true);

CREATE TABLE IF NOT EXISTS doctors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  specialty text DEFAULT '',
  clinic_name text DEFAULT '',
  consultation_fee numeric DEFAULT 0,
  patients_count integer DEFAULT 0,
  rating numeric DEFAULT 0,
  bio text DEFAULT '',
  phone text DEFAULT '',
  email text DEFAULT '',
  avatar text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active doctors"
  ON doctors FOR SELECT
  USING (is_active = true);

CREATE POLICY "Authenticated users can insert doctors"
  ON doctors FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update doctors"
  ON doctors FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete doctors"
  ON doctors FOR DELETE
  TO authenticated
  USING (true);
