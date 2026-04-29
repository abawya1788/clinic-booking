/*
  # Create Doctor Invitations Table

  ## Summary
  Creates a table to track clinic-sent invitations for doctors to join the platform.
  When a clinic invites a doctor, a record is stored here. The admin or backend
  can use this to send emails and track invitation status.

  ## New Tables
  - `doctor_invitations`
    - `id` (uuid, primary key)
    - `clinic_id` (uuid, FK to clinic_profiles)
    - `invited_by` (uuid, FK to users) - the clinic user who sent the invitation
    - `name` (text) - doctor's full name
    - `email` (text) - doctor's email
    - `phone` (text, optional)
    - `specialty` (text)
    - `consultation_fee` (numeric)
    - `profile_photo` (text, optional) - uploaded photo URL
    - `status` (text) - 'pending' | 'accepted' | 'rejected'
    - `created_at`, `updated_at` (timestamptz)

  ## Security
  - RLS enabled
  - Clinic users can insert and view their own invitations
*/

CREATE TABLE IF NOT EXISTS doctor_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id UUID REFERENCES clinic_profiles(id) ON DELETE CASCADE,
  invited_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  specialty TEXT NOT NULL,
  consultation_fee DECIMAL(10, 2) NOT NULL DEFAULT 0,
  profile_photo TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE doctor_invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clinic users can insert invitations"
  ON doctor_invitations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = invited_by);

CREATE POLICY "Clinic users can view their invitations"
  ON doctor_invitations FOR SELECT
  TO authenticated
  USING (auth.uid() = invited_by);

CREATE POLICY "Clinic users can update their invitations"
  ON doctor_invitations FOR UPDATE
  TO authenticated
  USING (auth.uid() = invited_by)
  WITH CHECK (auth.uid() = invited_by);
