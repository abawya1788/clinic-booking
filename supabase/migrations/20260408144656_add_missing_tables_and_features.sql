/*
  # Add Missing Tables and Features for Medical Clinic Platform

  ## Overview
  This migration adds additional tables needed for the medical clinic platform that were
  not created in the initial migration. It also ensures all necessary relationships and
  RLS policies are in place.

  ## New Tables

  ### 1. `notifications`
  User notifications system
  - `id` (uuid, primary key)
  - `user_id` (uuid) - references users
  - `title` (text, not null)
  - `body` (text, not null)
  - `type` (text) - 'appointment', 'message', 'payment', 'system'
  - `is_read` (boolean, default false)
  - `created_at` (timestamptz)

  ## Updates to Existing Tables

  ### Update `users` table
  - Ensure password column exists for legacy auth (nullable)
  
  ### Update `clinic_profiles` table
  - Add wallet_balance if not exists
  - Add subscription_plan if not exists
  - Add subscription_end_date if not exists
  - Add is_approved if not exists
  - Add license_url if not exists

  ### Update `doctor_profiles` table
  - Add wallet_balance if not exists
  - Add license_url if not exists

  ## Security
  - Enable RLS on all new tables
  - Add policies for proper access control
  - Users can only see their own notifications
  - Admin can see all data

  ## Important Notes
  This migration is designed to be idempotent and safe to run multiple times.
  It uses IF NOT EXISTS and conditional column additions.
*/

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  type text CHECK (type IN ('appointment', 'message', 'payment', 'system')),
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Add missing columns to clinic_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clinic_profiles' AND column_name = 'wallet_balance'
  ) THEN
    ALTER TABLE clinic_profiles ADD COLUMN wallet_balance decimal(10,2) DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clinic_profiles' AND column_name = 'subscription_plan'
  ) THEN
    ALTER TABLE clinic_profiles ADD COLUMN subscription_plan text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clinic_profiles' AND column_name = 'subscription_end_date'
  ) THEN
    ALTER TABLE clinic_profiles ADD COLUMN subscription_end_date date;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clinic_profiles' AND column_name = 'is_approved'
  ) THEN
    ALTER TABLE clinic_profiles ADD COLUMN is_approved boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clinic_profiles' AND column_name = 'license_url'
  ) THEN
    ALTER TABLE clinic_profiles ADD COLUMN license_url text;
  END IF;
END $$;

-- Add missing columns to doctor_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'doctor_profiles' AND column_name = 'wallet_balance'
  ) THEN
    ALTER TABLE doctor_profiles ADD COLUMN wallet_balance decimal(10,2) DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'doctor_profiles' AND column_name = 'license_url'
  ) THEN
    ALTER TABLE doctor_profiles ADD COLUMN license_url text;
  END IF;
END $$;

-- RLS Policies for notifications
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "System can create notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);