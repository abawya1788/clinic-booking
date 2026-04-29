/*
  # Create patient_profiles table

  1. New Tables
    - `patient_profiles`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users, unique)
      - `birthdate` (date)
      - `gender` (text)
      - `address` (text)
      - `national_id` (text)
      - `blood_type` (text)
      - `chronic_diseases` (text)
      - `allergies` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on patient_profiles table
    - Users can only access their own profile
    - Doctors can view patient profiles for their patients
*/

CREATE TABLE IF NOT EXISTS patient_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  birthdate date,
  gender text DEFAULT 'male',
  address text DEFAULT '',
  national_id text DEFAULT '',
  blood_type text DEFAULT 'O+',
  chronic_diseases text DEFAULT '',
  allergies text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE patient_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own patient profile"
  ON patient_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own patient profile"
  ON patient_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own patient profile"
  ON patient_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Doctors can view patient profiles"
  ON patient_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM appointments a
      JOIN doctor_profiles dp ON dp.id = a.doctor_id
      WHERE dp.user_id = auth.uid()
      AND a.patient_id = patient_profiles.user_id
    )
  );

CREATE INDEX IF NOT EXISTS idx_patient_profiles_user_id ON patient_profiles(user_id);
