/*
  # Add Health Vitals and Symptom Logs Tables

  1. New Tables
    - `health_vitals`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `type` (text: blood_pressure, heart_rate, blood_sugar, weight, temperature, oxygen)
      - `value` (text)
      - `unit` (text)
      - `notes` (text)
      - `recorded_at` (timestamptz)
      - `created_at` (timestamptz)

    - `symptom_logs`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `symptom` (text)
      - `severity` (int: 1-10)
      - `notes` (text)
      - `logged_at` (timestamptz)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Users can only read/write their own records
*/

CREATE TABLE IF NOT EXISTS health_vitals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  value text NOT NULL,
  unit text DEFAULT '',
  notes text DEFAULT '',
  recorded_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE health_vitals ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'health_vitals' AND policyname = 'Users can view own health vitals'
  ) THEN
    CREATE POLICY "Users can view own health vitals"
      ON health_vitals FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'health_vitals' AND policyname = 'Users can insert own health vitals'
  ) THEN
    CREATE POLICY "Users can insert own health vitals"
      ON health_vitals FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'health_vitals' AND policyname = 'Users can update own health vitals'
  ) THEN
    CREATE POLICY "Users can update own health vitals"
      ON health_vitals FOR UPDATE
      TO authenticated
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'health_vitals' AND policyname = 'Users can delete own health vitals'
  ) THEN
    CREATE POLICY "Users can delete own health vitals"
      ON health_vitals FOR DELETE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS symptom_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  symptom text NOT NULL,
  severity integer DEFAULT 5 CHECK (severity >= 1 AND severity <= 10),
  notes text DEFAULT '',
  logged_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE symptom_logs ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'symptom_logs' AND policyname = 'Users can view own symptom logs'
  ) THEN
    CREATE POLICY "Users can view own symptom logs"
      ON symptom_logs FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'symptom_logs' AND policyname = 'Users can insert own symptom logs'
  ) THEN
    CREATE POLICY "Users can insert own symptom logs"
      ON symptom_logs FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'symptom_logs' AND policyname = 'Users can update own symptom logs'
  ) THEN
    CREATE POLICY "Users can update own symptom logs"
      ON symptom_logs FOR UPDATE
      TO authenticated
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'symptom_logs' AND policyname = 'Users can delete own symptom logs'
  ) THEN
    CREATE POLICY "Users can delete own symptom logs"
      ON symptom_logs FOR DELETE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_health_vitals_user_id ON health_vitals(user_id);
CREATE INDEX IF NOT EXISTS idx_health_vitals_recorded_at ON health_vitals(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_symptom_logs_user_id ON symptom_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_symptom_logs_logged_at ON symptom_logs(logged_at DESC);
