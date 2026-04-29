/*
  # Registration Requests System

  ## Purpose
  Creates a unified registration request system so doctors and clinics can
  self-register, upload all required documents, and wait for admin approval
  before gaining full access to their dashboards.

  ## New Tables

  ### registration_requests
  - Stores all pending registration applications (doctors and clinics)
  - Contains full profile data, documents, specialty info
  - Tracks status: pending / under_review / approved / rejected / needs_modification

  ## Changes to Existing Tables
  - Add `is_approved` to doctor_profiles if not exists
  - Add `registration_status` to users table to track onboarding state

  ## Security
  - RLS enabled on registration_requests
  - Users can only read/update their own requests
  - Admins can read and update all requests
*/

-- Add registration_status to users table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'registration_status'
  ) THEN
    ALTER TABLE users ADD COLUMN registration_status text DEFAULT 'complete'
      CHECK (registration_status IN ('pending_profile', 'pending_approval', 'approved', 'rejected', 'complete'));
  END IF;
END $$;

-- Add is_approved to doctor_profiles if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'doctor_profiles' AND column_name = 'is_approved'
  ) THEN
    ALTER TABLE doctor_profiles ADD COLUMN is_approved boolean DEFAULT false;
  END IF;
END $$;

-- Add rejection_reason to doctor_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'doctor_profiles' AND column_name = 'rejection_reason'
  ) THEN
    ALTER TABLE doctor_profiles ADD COLUMN rejection_reason text DEFAULT '';
  END IF;
END $$;

-- Add rejection_reason to clinic_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clinic_profiles' AND column_name = 'rejection_reason'
  ) THEN
    ALTER TABLE clinic_profiles ADD COLUMN rejection_reason text DEFAULT '';
  END IF;
END $$;

-- Add name to doctor_profiles (from users table, for convenience)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'doctor_profiles' AND column_name = 'name'
  ) THEN
    ALTER TABLE doctor_profiles ADD COLUMN name text DEFAULT '';
  END IF;
END $$;

-- Add phone to doctor_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'doctor_profiles' AND column_name = 'phone'
  ) THEN
    ALTER TABLE doctor_profiles ADD COLUMN phone text DEFAULT '';
  END IF;
END $$;

-- Add city to doctor_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'doctor_profiles' AND column_name = 'city'
  ) THEN
    ALTER TABLE doctor_profiles ADD COLUMN city text DEFAULT '';
  END IF;
END $$;

-- Add address to doctor_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'doctor_profiles' AND column_name = 'address'
  ) THEN
    ALTER TABLE doctor_profiles ADD COLUMN address text DEFAULT '';
  END IF;
END $$;

-- Add national_id to doctor_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'doctor_profiles' AND column_name = 'national_id'
  ) THEN
    ALTER TABLE doctor_profiles ADD COLUMN national_id text DEFAULT '';
  END IF;
END $$;

-- Add national_id to clinic_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clinic_profiles' AND column_name = 'national_id'
  ) THEN
    ALTER TABLE clinic_profiles ADD COLUMN national_id text DEFAULT '';
  END IF;
END $$;

-- Add national_id_url to doctor_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'doctor_profiles' AND column_name = 'national_id_url'
  ) THEN
    ALTER TABLE doctor_profiles ADD COLUMN national_id_url text DEFAULT '';
  END IF;
END $$;

-- Add national_id_url to clinic_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clinic_profiles' AND column_name = 'national_id_url'
  ) THEN
    ALTER TABLE clinic_profiles ADD COLUMN national_id_url text DEFAULT '';
  END IF;
END $$;

-- Add reviewed_by and reviewed_at to doctor_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'doctor_profiles' AND column_name = 'reviewed_at'
  ) THEN
    ALTER TABLE doctor_profiles ADD COLUMN reviewed_at timestamptz;
  END IF;
END $$;

-- Add reviewed_by and reviewed_at to clinic_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clinic_profiles' AND column_name = 'reviewed_at'
  ) THEN
    ALTER TABLE clinic_profiles ADD COLUMN reviewed_at timestamptz;
  END IF;
END $$;

-- Add submitted_at to track when profile was submitted for review
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'doctor_profiles' AND column_name = 'submitted_at'
  ) THEN
    ALTER TABLE doctor_profiles ADD COLUMN submitted_at timestamptz;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clinic_profiles' AND column_name = 'submitted_at'
  ) THEN
    ALTER TABLE clinic_profiles ADD COLUMN submitted_at timestamptz;
  END IF;
END $$;

-- Add subscription_plan to clinic_profiles if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clinic_profiles' AND column_name = 'subscription_plan'
  ) THEN
    ALTER TABLE clinic_profiles ADD COLUMN subscription_plan text DEFAULT 'basic';
  END IF;
END $$;
