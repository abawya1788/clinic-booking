/*
  # Invitation Links & Per-User Feature Permissions System

  ## Purpose
  1. Creates a unified invitation links system that allows admin to send
     personalized invitation links to doctors, clinics, pharmacies, labs,
     and pharma companies. Each link is unique, expires after 7 days,
     and pre-fills registration data.

  2. Creates a feature_permissions table to control which features
     are enabled/disabled per individual user, overriding global settings.

  ## New Tables

  ### platform_invitations
  - Stores invitation tokens with entity type, pre-filled data
  - Admin can generate these and send them via email/WhatsApp
  - Token expires after 7 days
  - Tracks status: pending / accepted / expired

  ### feature_permissions
  - Per-user feature enable/disable overrides
  - Admin can grant or revoke specific features for any user

  ### platform_features_config
  - Global platform feature toggles
  - Stores feature key, enabled status, affected roles

  ## Security
  - RLS enabled on all new tables
  - Only admins can insert/update invitations and permissions
  - Users can only read their own permissions
*/

-- Platform invitations table
CREATE TABLE IF NOT EXISTS platform_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  entity_type text NOT NULL CHECK (entity_type IN ('doctor', 'clinic', 'pharmacy', 'lab', 'pharma_company')),
  invited_name text NOT NULL DEFAULT '',
  invited_email text NOT NULL DEFAULT '',
  invited_phone text DEFAULT '',
  specialty text DEFAULT '',
  city text DEFAULT '',
  pre_filled_data jsonb DEFAULT '{}',
  notes text DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired', 'cancelled')),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days'),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  accepted_by uuid REFERENCES users(id) ON DELETE SET NULL,
  accepted_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE platform_invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage all invitations"
  ON platform_invitations FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can insert invitations"
  ON platform_invitations FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update invitations"
  ON platform_invitations FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Anyone can read pending invitation by token"
  ON platform_invitations FOR SELECT
  TO anon
  USING (status = 'pending' AND expires_at > now());

-- Feature permissions per user (overrides global settings)
CREATE TABLE IF NOT EXISTS feature_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  feature_key text NOT NULL,
  is_enabled boolean NOT NULL DEFAULT true,
  granted_by uuid REFERENCES users(id) ON DELETE SET NULL,
  granted_at timestamptz DEFAULT now(),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, feature_key)
);

ALTER TABLE feature_permissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own feature permissions"
  ON feature_permissions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can read all feature permissions"
  ON feature_permissions FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Admins can insert feature permissions"
  ON feature_permissions FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Admins can update feature permissions"
  ON feature_permissions FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Admins can delete feature permissions"
  ON feature_permissions FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- Global platform features configuration
CREATE TABLE IF NOT EXISTS platform_features_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  feature_key text UNIQUE NOT NULL,
  feature_name text NOT NULL,
  feature_name_ar text NOT NULL,
  description_ar text DEFAULT '',
  category text NOT NULL DEFAULT 'core',
  is_enabled_globally boolean DEFAULT true,
  affected_roles text[] DEFAULT '{}',
  is_premium boolean DEFAULT false,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE platform_features_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can read features config"
  ON platform_features_config FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage features config"
  ON platform_features_config FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Admins can update features config"
  ON platform_features_config FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- Seed default features
INSERT INTO platform_features_config (feature_key, feature_name, feature_name_ar, description_ar, category, is_enabled_globally, affected_roles, is_premium, sort_order)
VALUES
  ('video_call', 'Video Call', 'مكالمات الفيديو', 'تمكين الاستشارات عبر الفيديو', 'communication', true, ARRAY['doctor','patient'], true, 1),
  ('ai_chatbot', 'AI Chatbot', 'الذكاء الاصطناعي', 'روبوت محادثة ذكي للمرضى', 'ai', true, ARRAY['doctor','clinic','patient'], true, 2),
  ('online_payment', 'Online Payment', 'الدفع الإلكتروني', 'دفع رسوم الكشف أونلاين', 'payments', true, ARRAY['doctor','clinic','patient'], false, 3),
  ('wallet', 'Wallet System', 'نظام المحفظة', 'محفظة إلكترونية داخلية', 'payments', true, ARRAY['doctor','clinic','patient'], false, 4),
  ('digital_prescription', 'Digital Prescriptions', 'الوصفات الرقمية', 'إصدار وصفات طبية رقمية', 'core', true, ARRAY['doctor'], false, 5),
  ('patient_records', 'Patient Records', 'سجلات المرضى', 'الوصول لسجلات المرضى الكاملة', 'core', true, ARRAY['doctor','clinic'], false, 6),
  ('appointment_booking', 'Appointment Booking', 'حجز المواعيد', 'نظام حجز مواعيد متكامل', 'core', true, ARRAY['doctor','clinic','patient'], false, 7),
  ('reminders', 'Reminders', 'التذكيرات', 'إرسال تذكيرات للمرضى', 'communication', true, ARRAY['patient'], false, 8),
  ('analytics', 'Advanced Analytics', 'التحليلات المتقدمة', 'تقارير وإحصائيات تفصيلية', 'analytics', true, ARRAY['doctor','clinic'], true, 9),
  ('multi_clinic', 'Multi-Clinic Support', 'دعم متعدد العيادات', 'إدارة أكثر من عيادة', 'core', true, ARRAY['doctor','clinic'], true, 10),
  ('ratings', 'Ratings & Reviews', 'التقييمات والمراجعات', 'نظام تقييم الأطباء', 'core', true, ARRAY['doctor','patient'], false, 11),
  ('messaging', 'Messaging', 'نظام المحادثات', 'تواصل مباشر بين الطبيب والمريض', 'communication', true, ARRAY['doctor','clinic','patient'], false, 12),
  ('lab_integration', 'Lab Integration', 'ربط المختبرات', 'ربط نتائج التحاليل المخبرية', 'integrations', false, ARRAY['doctor','lab'], true, 13),
  ('pharmacy_integration', 'Pharmacy Integration', 'ربط الصيدليات', 'صرف الوصفات من الصيدليات', 'integrations', false, ARRAY['doctor','pharmacy'], true, 14),
  ('push_notifications', 'Push Notifications', 'الإشعارات الفورية', 'إشعارات فورية للمستخدمين', 'communication', true, ARRAY['doctor','clinic','patient'], false, 15),
  ('health_tracker', 'Health Tracker', 'متتبع الصحة', 'تتبع المؤشرات الصحية للمريض', 'core', true, ARRAY['patient'], false, 16),
  ('treatment_assistant', 'AI Treatment Assistant', 'مساعد العلاج الذكي', 'مساعد ذكي لاقتراح خطط العلاج', 'ai', true, ARRAY['doctor'], true, 17)
ON CONFLICT (feature_key) DO NOTHING;

-- Add invited_via column to users for tracking
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'invited_via'
  ) THEN
    ALTER TABLE users ADD COLUMN invited_via uuid REFERENCES platform_invitations(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Index for fast token lookup
CREATE INDEX IF NOT EXISTS idx_platform_invitations_token ON platform_invitations(token);
CREATE INDEX IF NOT EXISTS idx_platform_invitations_status ON platform_invitations(status);
CREATE INDEX IF NOT EXISTS idx_feature_permissions_user_id ON feature_permissions(user_id);
