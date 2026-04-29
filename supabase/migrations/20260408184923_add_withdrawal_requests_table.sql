/*
  # Add Withdrawal Requests Table

  ## Summary
  Creates a table for clinic/doctor withdrawal requests so users can request
  payouts from their wallet balance.

  ## New Tables
  - `withdrawal_requests`
    - `id` (uuid, primary key)
    - `wallet_id` (uuid, FK to wallets)
    - `user_id` (uuid, FK to users) - owner of the request
    - `amount` (numeric) - requested withdrawal amount
    - `method` (text) - withdrawal method: 'vodafone_cash' | 'bank_transfer'
    - `account_number` (text) - destination account number
    - `account_name` (text, optional) - name on the account
    - `status` (text) - 'pending' | 'approved' | 'rejected'
    - `notes` (text, optional) - admin notes
    - `created_at`, `updated_at` (timestamptz)

  ## Security
  - RLS enabled
  - Users can only insert/select their own requests
*/

CREATE TABLE IF NOT EXISTS withdrawal_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID REFERENCES wallets(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
  method TEXT NOT NULL CHECK (method IN ('vodafone_cash', 'bank_transfer')),
  account_number TEXT NOT NULL,
  account_name TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE withdrawal_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own withdrawal requests"
  ON withdrawal_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own withdrawal requests"
  ON withdrawal_requests FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
