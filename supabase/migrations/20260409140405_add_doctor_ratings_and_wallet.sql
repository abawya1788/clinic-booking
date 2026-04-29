/*
  # Add Doctor Ratings and Patient Wallet Support

  1. New Tables
    - `doctor_ratings`
      - `id` (uuid, primary key)
      - `doctor_id` (uuid, references doctor_profiles)
      - `patient_id` (uuid, references users)
      - `appointment_id` (uuid, nullable)
      - `rating` (integer, 1-5)
      - `comment` (text, nullable)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `doctor_ratings`
    - Patients can insert their own ratings
    - Anyone can read ratings (public)
*/

CREATE TABLE IF NOT EXISTS doctor_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  patient_id uuid REFERENCES users(id) ON DELETE CASCADE,
  appointment_id uuid,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE doctor_ratings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view doctor ratings"
  ON doctor_ratings FOR SELECT
  USING (true);

CREATE POLICY "Authenticated patients can insert ratings"
  ON doctor_ratings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "Patients can update own ratings"
  ON doctor_ratings FOR UPDATE
  TO authenticated
  USING (auth.uid() = patient_id)
  WITH CHECK (auth.uid() = patient_id);

CREATE INDEX IF NOT EXISTS idx_doctor_ratings_doctor_id ON doctor_ratings(doctor_id);
CREATE INDEX IF NOT EXISTS idx_doctor_ratings_patient_id ON doctor_ratings(patient_id);
