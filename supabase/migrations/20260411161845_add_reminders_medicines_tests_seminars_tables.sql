/*
  # Add reminders, pharmacy medicines, lab tests with prices, pharma seminars tables

  ## New Tables

  ### reminders
  - Patient medication and appointment reminders
  - id, patient_id, title, description, type (medicine/appointment/general), reminder_time, reminder_date, is_done, is_active

  ### pharmacy_medicines
  - Medicines available at each pharmacy with prices
  - id, pharmacy_id, name, category, price, in_stock, description

  ### lab_test_prices
  - Lab tests with prices per laboratory
  - id, lab_id, test_name, category, price, turnaround_hours

  ### pharma_seminars
  - Upcoming seminars organized by pharma companies
  - id, company_id, title, description, date, location, registration_link

  ## Security
  - RLS enabled on all tables
  - Authenticated users can manage their own data
  - Public can read pharmacy/lab/company data
*/

CREATE TABLE IF NOT EXISTS reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  description text DEFAULT '',
  type text DEFAULT 'general',
  reminder_time text DEFAULT '',
  reminder_date date,
  is_done boolean DEFAULT false,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Patients can view own reminders"
  ON reminders FOR SELECT
  TO authenticated
  USING (auth.uid() = patient_id);

CREATE POLICY "Patients can insert own reminders"
  ON reminders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Patients can update own reminders"
  ON reminders FOR UPDATE
  TO authenticated
  USING (auth.uid() = patient_id)
  WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Patients can delete own reminders"
  ON reminders FOR DELETE
  TO authenticated
  USING (auth.uid() = patient_id);

CREATE TABLE IF NOT EXISTS pharmacy_medicines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pharmacy_id uuid NOT NULL,
  name text NOT NULL DEFAULT '',
  category text DEFAULT 'عام',
  price numeric DEFAULT 0,
  in_stock boolean DEFAULT true,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE pharmacy_medicines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view pharmacy medicines"
  ON pharmacy_medicines FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert pharmacy medicines"
  ON pharmacy_medicines FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update pharmacy medicines"
  ON pharmacy_medicines FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete pharmacy medicines"
  ON pharmacy_medicines FOR DELETE
  TO authenticated
  USING (true);

CREATE TABLE IF NOT EXISTS lab_test_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lab_id uuid NOT NULL,
  test_name text NOT NULL DEFAULT '',
  category text DEFAULT 'عام',
  price numeric DEFAULT 0,
  turnaround_hours integer DEFAULT 24,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE lab_test_prices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view lab test prices"
  ON lab_test_prices FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert lab tests"
  ON lab_test_prices FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update lab tests"
  ON lab_test_prices FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete lab tests"
  ON lab_test_prices FOR DELETE
  TO authenticated
  USING (true);

CREATE TABLE IF NOT EXISTS pharma_seminars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL,
  title text NOT NULL DEFAULT '',
  description text DEFAULT '',
  seminar_date date,
  location text DEFAULT '',
  registration_link text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE pharma_seminars ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active seminars"
  ON pharma_seminars FOR SELECT
  USING (is_active = true);

CREATE POLICY "Authenticated users can insert seminars"
  ON pharma_seminars FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update seminars"
  ON pharma_seminars FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete seminars"
  ON pharma_seminars FOR DELETE
  TO authenticated
  USING (true);
