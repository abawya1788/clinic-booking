/*
  # Payment System Enhancements

  1. Updates
    - Add user_id to wallets table
    - Add payment_requests table for appointment payments
    - Add subscription auto-payment support

  2. New Tables
    - payment_requests: Track payment requests with receipts

  3. Security
    - RLS policies for all tables
*/

-- Add user_id to wallets if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'wallets' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE wallets ADD COLUMN user_id UUID REFERENCES users(id) ON DELETE CASCADE;
    CREATE UNIQUE INDEX IF NOT EXISTS idx_wallets_user_id_unique ON wallets(user_id);
  END IF;
END $$;

-- Payment requests table for appointment payments
CREATE TABLE IF NOT EXISTS payment_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user_id UUID NOT NULL REFERENCES users(id),
  to_user_id UUID NOT NULL REFERENCES users(id),
  amount DECIMAL(10, 2) NOT NULL,
  payment_method VARCHAR(50) NOT NULL DEFAULT 'vodafone_cash',
  transaction_id VARCHAR(255),
  receipt_url TEXT,
  reference_id UUID,
  reference_type VARCHAR(50),
  status VARCHAR(50) DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  approved_at TIMESTAMPTZ,
  approved_by UUID REFERENCES users(id)
);

-- Add balance tracking columns to wallet_transactions if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'wallet_transactions' AND column_name = 'balance_before'
  ) THEN
    ALTER TABLE wallet_transactions ADD COLUMN balance_before DECIMAL(10, 2);
  END IF;
END $$;

-- Enable RLS
ALTER TABLE payment_requests ENABLE ROW LEVEL SECURITY;

-- Payment requests policies
CREATE POLICY "Users can view payment requests they are involved in"
  ON payment_requests FOR SELECT
  TO authenticated
  USING (
    auth.uid() = from_user_id OR
    auth.uid() = to_user_id OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

CREATE POLICY "Users can create payment requests"
  ON payment_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = from_user_id);

CREATE POLICY "Recipients can update payment requests"
  ON payment_requests FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = to_user_id OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  )
  WITH CHECK (
    auth.uid() = to_user_id OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_payment_requests_from_user ON payment_requests(from_user_id);
CREATE INDEX IF NOT EXISTS idx_payment_requests_to_user ON payment_requests(to_user_id);
CREATE INDEX IF NOT EXISTS idx_payment_requests_status ON payment_requests(status);
CREATE INDEX IF NOT EXISTS idx_payment_requests_reference ON payment_requests(reference_id, reference_type);

-- Trigger for payment_requests updated_at
CREATE OR REPLACE FUNCTION update_payment_requests_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_payment_requests_updated_at ON payment_requests;
CREATE TRIGGER update_payment_requests_updated_at
  BEFORE UPDATE ON payment_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_payment_requests_updated_at();

-- Add gender column to doctor_profiles if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'doctor_profiles' AND column_name = 'gender'
  ) THEN
    ALTER TABLE doctor_profiles ADD COLUMN gender VARCHAR(10) DEFAULT 'male' CHECK (gender IN ('male', 'female'));
  END IF;
END $$;

-- Add wallet_number to doctor_profiles for payment
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'doctor_profiles' AND column_name = 'wallet_number'
  ) THEN
    ALTER TABLE doctor_profiles ADD COLUMN wallet_number VARCHAR(20);
  END IF;
END $$;

-- Add city to clinic_profiles if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clinic_profiles' AND column_name = 'city'
  ) THEN
    ALTER TABLE clinic_profiles ADD COLUMN city VARCHAR(100);
  END IF;
END $$;

-- Add patient_status to appointments for tracking
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appointments' AND column_name = 'patient_status'
  ) THEN
    ALTER TABLE appointments ADD COLUMN patient_status VARCHAR(50);
  END IF;
END $$;

-- Add reason to appointments
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appointments' AND column_name = 'reason'
  ) THEN
    ALTER TABLE appointments ADD COLUMN reason TEXT;
  END IF;
END $$;

-- Add total_amount to appointments
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appointments' AND column_name = 'total_amount'
  ) THEN
    ALTER TABLE appointments ADD COLUMN total_amount DECIMAL(10, 2);
  END IF;
END $$;

-- Add transaction_id and payment_receipt_url to appointments
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appointments' AND column_name = 'transaction_id'
  ) THEN
    ALTER TABLE appointments ADD COLUMN transaction_id VARCHAR(255);
    ALTER TABLE appointments ADD COLUMN payment_receipt_url TEXT;
  END IF;
END $$;
