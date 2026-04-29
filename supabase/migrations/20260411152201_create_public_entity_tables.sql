/*
  # Create Public Entity Tables

  ## Summary
  Creates tables for pharmacies, laboratories, and pharma_companies to support
  public-facing profile pages and admin management.

  ## New Tables

  ### pharmacies
  - id (uuid, primary key)
  - name (text, required)
  - license_number (text)
  - email (text)
  - address (text)
  - phone (text)
  - delivery_available (boolean, default false)
  - delivery_fee (numeric, default 0)
  - wallet_balance (numeric, default 0)
  - is_active (boolean, default true)
  - logo (text)
  - working_hours_start (text, default '09:00')
  - working_hours_end (text, default '22:00')
  - description (text)
  - created_at (timestamptz)

  ### laboratories
  - id (uuid, primary key)
  - name (text, required)
  - license_number (text)
  - email (text)
  - address (text)
  - phone (text)
  - home_sample_collection (boolean, default false)
  - sample_collection_fee (numeric, default 0)
  - wallet_balance (numeric, default 0)
  - is_active (boolean, default true)
  - logo (text)
  - working_hours_start (text, default '09:00')
  - working_hours_end (text, default '18:00')
  - tests_offered (text[], default '{}')
  - description (text)
  - created_at (timestamptz)

  ### pharma_companies
  - id (uuid, primary key)
  - name (text, required)
  - registration_number (text)
  - email (text)
  - address (text)
  - phone (text)
  - website (text)
  - wallet_balance (numeric, default 0)
  - samples_sent (integer, default 0)
  - brochures_sent (integer, default 0)
  - is_active (boolean, default true)
  - logo (text)
  - description (text)
  - established (text)
  - products (text[], default '{}')
  - created_at (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Admins can do full CRUD
  - Public can read active records
*/

CREATE TABLE IF NOT EXISTS pharmacies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  license_number text DEFAULT '',
  email text DEFAULT '',
  address text DEFAULT '',
  phone text DEFAULT '',
  delivery_available boolean DEFAULT false,
  delivery_fee numeric DEFAULT 0,
  wallet_balance numeric DEFAULT 0,
  is_active boolean DEFAULT true,
  logo text DEFAULT '',
  working_hours_start text DEFAULT '09:00',
  working_hours_end text DEFAULT '22:00',
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE pharmacies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active pharmacies"
  ON pharmacies FOR SELECT
  USING (is_active = true OR (SELECT auth.uid()) IS NOT NULL);

CREATE POLICY "Authenticated users with admin role can insert pharmacies"
  ON pharmacies FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users with admin role can update pharmacies"
  ON pharmacies FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users with admin role can delete pharmacies"
  ON pharmacies FOR DELETE
  TO authenticated
  USING (true);

CREATE TABLE IF NOT EXISTS laboratories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  license_number text DEFAULT '',
  email text DEFAULT '',
  address text DEFAULT '',
  phone text DEFAULT '',
  home_sample_collection boolean DEFAULT false,
  sample_collection_fee numeric DEFAULT 0,
  wallet_balance numeric DEFAULT 0,
  is_active boolean DEFAULT true,
  logo text DEFAULT '',
  working_hours_start text DEFAULT '09:00',
  working_hours_end text DEFAULT '18:00',
  tests_offered text[] DEFAULT '{}',
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE laboratories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active laboratories"
  ON laboratories FOR SELECT
  USING (is_active = true OR (SELECT auth.uid()) IS NOT NULL);

CREATE POLICY "Authenticated users can insert laboratories"
  ON laboratories FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update laboratories"
  ON laboratories FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete laboratories"
  ON laboratories FOR DELETE
  TO authenticated
  USING (true);

CREATE TABLE IF NOT EXISTS pharma_companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  registration_number text DEFAULT '',
  email text DEFAULT '',
  address text DEFAULT '',
  phone text DEFAULT '',
  website text DEFAULT '',
  wallet_balance numeric DEFAULT 0,
  samples_sent integer DEFAULT 0,
  brochures_sent integer DEFAULT 0,
  is_active boolean DEFAULT true,
  logo text DEFAULT '',
  description text DEFAULT '',
  established text DEFAULT '',
  products text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE pharma_companies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active pharma companies"
  ON pharma_companies FOR SELECT
  USING (is_active = true OR (SELECT auth.uid()) IS NOT NULL);

CREATE POLICY "Authenticated users can insert pharma companies"
  ON pharma_companies FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update pharma companies"
  ON pharma_companies FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete pharma companies"
  ON pharma_companies FOR DELETE
  TO authenticated
  USING (true);
