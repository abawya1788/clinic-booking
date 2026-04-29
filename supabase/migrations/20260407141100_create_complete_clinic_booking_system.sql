/*
  # إنشاء نظام حجز العيادات الكامل
  
  ## الجداول الرئيسية
  
  ### 1. جدول المستخدمين (users)
  - id: معرف فريد
  - email: البريد الإلكتروني
  - password: كلمة المرور المشفرة
  - name: الاسم
  - phone: رقم الهاتف
  - role: الدور (admin, clinic, doctor, patient)
  - is_active: حالة النشاط
  - email_verified_at: تاريخ التحقق من البريد
  
  ### 2. جدول ملفات العيادات (clinic_profiles)
  - id: معرف فريد
  - user_id: معرف المستخدم
  - name: اسم العيادة
  - type: نوع العيادة
  - address: العنوان
  - latitude/longitude: الإحداثيات
  - phone: رقم الهاتف
  - wallet_id: معرف المحفظة
  - slug: الرابط الفريد
  
  ### 3. جدول ملفات الأطباء (doctor_profiles)
  - id: معرف فريد
  - user_id: معرف المستخدم
  - specialty: التخصص
  - consultation_fee: سعر الكشف
  - profile_photo: الصورة الشخصية
  - signature_image: صورة التوقيع
  - bio: السيرة الذاتية
  - wallet_id: معرف المحفظة
  - slug: الرابط الفريد
  
  ### 4. طلبات الموافقة على العيادات (clinic_approval_requests)
  - id: معرف فريد
  - clinic_name: اسم العيادة
  - email: البريد الإلكتروني
  - phone: رقم الهاتف
  - address: العنوان
  - license_document: رابط وثيقة الترخيص
  - id_document: رابط بطاقة الهوية
  - status: الحالة (pending, approved, rejected, need_modification)
  - admin_notes: ملاحظات المدير
  
  ### 5. جدول المواعيد (appointments)
  - id: معرف فريد
  - patient_id: معرف المريض
  - doctor_id: معرف الدكتور
  - clinic_id: معرف العيادة
  - appointment_date: تاريخ الموعد
  - appointment_time: وقت الموعد
  - status: الحالة (pending, confirmed, on_the_way, arrived, completed, cancelled)
  - disease_type: نوع المرض
  - fee: رسوم الكشف
  - payment_status: حالة الدفع
  
  ### 6. جدول المحافظ (wallets)
  - id: معرف فريد
  - wallet_type: نوع المحفظة (clinic, doctor, patient)
  - balance: الرصيد
  - currency: العملة
  
  ### 7. جدول معاملات المحافظ (wallet_transactions)
  - id: معرف فريد
  - wallet_id: معرف المحفظة
  - amount: المبلغ
  - type: النوع (deposit, withdraw, transfer)
  - status: الحالة
  - balance_after: الرصيد بعد العملية
  
  ### 8. جدول طلبات الإيداع (wallet_deposit_requests)
  - id: معرف فريد
  - wallet_id: معرف المحفظة
  - amount: المبلغ
  - receipt_image: صورة الإيصال
  - transaction_id: رقم المعاملة
  - status: الحالة
  
  ### 9. جدول الاشتراكات (subscriptions)
  - id: معرف فريد
  - user_id: معرف المستخدم
  - plan_name: اسم الباقة
  - price: السعر
  - start_date: تاريخ البداية
  - end_date: تاريخ النهاية
  - is_active: حالة النشاط
  
  ### 10. جدول الملفات الطبية (medical_records)
  - id: معرف فريد
  - patient_id: معرف المريض
  - doctor_id: معرف الدكتور
  - diagnosis: التشخيص
  - treatment: العلاج
  - notes: ملاحظات
  - follow_up_date: تاريخ المراجعة
  
  ### 11. جدول الروشتات (prescriptions)
  - id: معرف فريد
  - patient_id: معرف المريض
  - doctor_id: معرف الدكتور
  - medical_record_id: معرف الملف الطبي
  - prescription_number: رقم الروشتة
  
  ### 12. جدول أدوية الروشتة (prescription_items)
  - id: معرف فريد
  - prescription_id: معرف الروشتة
  - drug_name: اسم الدواء
  - dosage: الجرعة
  - frequency: عدد المرات
  - duration_days: المدة بالأيام
  - instructions: تعليمات
  
  ### 13. جدول جدول الأدوية (medication_schedule)
  - id: معرف فريد
  - prescription_item_id: معرف الدواء
  - patient_id: معرف المريض
  - scheduled_time: الوقت المجدول
  - scheduled_date: التاريخ المجدول
  - status: الحالة
  
  ### 14. جدول المراسلات (messages)
  - id: معرف فريد
  - sender_id: معرف المرسل
  - receiver_id: معرف المستقبل
  - message_text: نص الرسالة
  - is_bot_reply: رد آلي من البوت
  - read_at: تاريخ القراءة
  
  ### 15. جدول الميزات (feature_toggles)
  - id: معرف فريد
  - user_id: معرف المستخدم
  - feature_name: اسم الميزة
  - is_enabled: مفعل أم لا
  
  ### 16. جدول سجل النشاطات (activity_log)
  - id: معرف فريد
  - user_id: معرف المستخدم
  - action: الإجراء
  - entity_type: نوع الكيان
  - entity_id: معرف الكيان
  - description: الوصف
  
  ## الأمان
  - تفعيل RLS على جميع الجداول
  - سياسات أمان مخصصة لكل دور
*/

-- إنشاء جدول المستخدمين
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password text,
  name text NOT NULL,
  phone text,
  role text NOT NULL CHECK (role IN ('admin', 'clinic', 'doctor', 'patient')),
  is_active boolean DEFAULT true,
  profile_photo text,
  email_verified_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- إنشاء جدول ملفات العيادات
CREATE TABLE IF NOT EXISTS clinic_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text DEFAULT 'private_clinic',
  address text,
  latitude decimal(10, 8),
  longitude decimal(11, 8),
  phone text,
  description text,
  logo text,
  wallet_id uuid,
  slug text UNIQUE NOT NULL,
  working_hours jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- إنشاء جدول ملفات الأطباء
CREATE TABLE IF NOT EXISTS doctor_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  specialty text NOT NULL,
  consultation_fee decimal(10, 2) NOT NULL DEFAULT 0,
  profile_photo text,
  signature_image text,
  bio text,
  license_number text,
  wallet_id uuid,
  slug text UNIQUE NOT NULL,
  years_of_experience int DEFAULT 0,
  is_completed boolean DEFAULT false,
  invitation_token text,
  invitation_expires timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- إنشاء جدول ربط الأطباء بالعيادات
CREATE TABLE IF NOT EXISTS doctor_clinic (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  clinic_id uuid NOT NULL REFERENCES clinic_profiles(id) ON DELETE CASCADE,
  is_owner boolean DEFAULT false,
  join_date date DEFAULT CURRENT_DATE,
  status text DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at timestamptz DEFAULT now()
);

-- إنشاء جدول طلبات الموافقة
CREATE TABLE IF NOT EXISTS clinic_approval_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_name text NOT NULL,
  email text NOT NULL,
  phone text,
  address text,
  license_document text,
  id_document text,
  logo text,
  subscription_plan_id int,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'need_modification')),
  admin_notes text,
  reviewed_by uuid REFERENCES users(id),
  reviewed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- إنشاء جدول المواعيد
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  clinic_id uuid NOT NULL REFERENCES clinic_profiles(id) ON DELETE CASCADE,
  appointment_date date NOT NULL,
  appointment_time time NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'on_the_way', 'delayed', 'arrived', 'completed', 'cancelled')),
  disease_type text,
  fee decimal(10, 2) NOT NULL,
  payment_status text DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
  delay_minutes int DEFAULT 0,
  cancellation_reason text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- إنشاء جدول المحافظ
CREATE TABLE IF NOT EXISTS wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_type text NOT NULL CHECK (wallet_type IN ('clinic', 'doctor', 'patient')),
  balance decimal(10, 2) DEFAULT 0,
  currency text DEFAULT 'EGP',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- إنشاء جدول حسابات المحافظ الخارجية
CREATE TABLE IF NOT EXISTS wallet_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id uuid NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  provider_type text NOT NULL CHECK (provider_type IN ('vodafone_cash', 'instapay', 'bank_account')),
  account_number text NOT NULL,
  account_name text,
  is_verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- إنشاء جدول معاملات المحافظ
CREATE TABLE IF NOT EXISTS wallet_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id uuid NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  amount decimal(10, 2) NOT NULL,
  type text NOT NULL CHECK (type IN ('deposit', 'withdraw', 'transfer', 'subscription_payment')),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')),
  balance_after decimal(10, 2),
  description text,
  reference_id uuid,
  created_at timestamptz DEFAULT now()
);

-- إنشاء جدول طلبات الإيداع
CREATE TABLE IF NOT EXISTS wallet_deposit_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id uuid NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  amount decimal(10, 2) NOT NULL,
  external_account text,
  receipt_image text,
  transaction_id text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  approved_by uuid REFERENCES users(id),
  approved_at timestamptz,
  rejection_reason text,
  created_at timestamptz DEFAULT now()
);

-- إنشاء جدول تحويلات المحافظ
CREATE TABLE IF NOT EXISTS wallet_transfers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_wallet_id uuid NOT NULL REFERENCES wallets(id),
  to_wallet_id uuid NOT NULL REFERENCES wallets(id),
  amount decimal(10, 2) NOT NULL,
  transfer_type text DEFAULT 'payment' CHECK (transfer_type IN ('payment', 'refund')),
  status text DEFAULT 'completed',
  created_at timestamptz DEFAULT now()
);

-- إنشاء جدول الاشتراكات
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_name text NOT NULL,
  price decimal(10, 2) NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  is_active boolean DEFAULT true,
  auto_renew boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- إنشاء جدول الملفات الطبية
CREATE TABLE IF NOT EXISTS medical_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  appointment_id uuid REFERENCES appointments(id),
  diagnosis text NOT NULL,
  treatment text,
  notes text,
  follow_up_date date,
  follow_up_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- إنشاء جدول الفحوصات الطبية
CREATE TABLE IF NOT EXISTS patient_investigations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  medical_record_id uuid REFERENCES medical_records(id),
  investigation_type text,
  file_url text NOT NULL,
  uploaded_at timestamptz DEFAULT now()
);

-- إنشاء جدول الروشتات
CREATE TABLE IF NOT EXISTS prescriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  medical_record_id uuid REFERENCES medical_records(id),
  prescription_number text UNIQUE NOT NULL,
  prescription_date date DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

-- إنشاء جدول أدوية الروشتة
CREATE TABLE IF NOT EXISTS prescription_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prescription_id uuid NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
  drug_name text NOT NULL,
  dosage text NOT NULL,
  frequency text NOT NULL,
  duration_days int NOT NULL,
  instructions text,
  created_at timestamptz DEFAULT now()
);

-- إنشاء جدول جدول الأدوية
CREATE TABLE IF NOT EXISTS medication_schedule (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prescription_item_id uuid NOT NULL REFERENCES prescription_items(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scheduled_time time NOT NULL,
  scheduled_date date NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'taken', 'missed', 'skipped')),
  taken_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- إنشاء جدول المراسلات
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message_text text NOT NULL,
  is_bot_reply boolean DEFAULT false,
  read_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- إنشاء جدول الميزات
CREATE TABLE IF NOT EXISTS feature_toggles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  feature_name text NOT NULL CHECK (feature_name IN ('ai_bot', 'emr', 'patient_tracking', 'online_payment')),
  is_enabled boolean DEFAULT false,
  enabled_by uuid REFERENCES users(id),
  enabled_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, feature_name)
);

-- إنشاء جدول سجل النشاطات
CREATE TABLE IF NOT EXISTS activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text,
  entity_id uuid,
  description text NOT NULL,
  ip_address text,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

-- تفعيل RLS على جميع الجداول
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinic_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_clinic ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinic_approval_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_deposit_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_investigations ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescription_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE medication_schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE feature_toggles ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- سياسات الأمان لجدول المستخدمين
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- سياسات الأمان لجدول ملفات العيادات
CREATE POLICY "Anyone can view active clinics"
  ON clinic_profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Clinics can update own profile"
  ON clinic_profiles FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- سياسات الأمان لجدول ملفات الأطباء
CREATE POLICY "Anyone can view active doctors"
  ON doctor_profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Doctors can update own profile"
  ON doctor_profiles FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- سياسات الأمان لجدول المواعيد
CREATE POLICY "Patients can view own appointments"
  ON appointments FOR SELECT
  TO authenticated
  USING (patient_id = auth.uid());

CREATE POLICY "Doctors can view their appointments"
  ON appointments FOR SELECT
  TO authenticated
  USING (
    doctor_id IN (
      SELECT id FROM doctor_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Patients can create appointments"
  ON appointments FOR INSERT
  TO authenticated
  WITH CHECK (patient_id = auth.uid());

CREATE POLICY "Patients can update own appointments"
  ON appointments FOR UPDATE
  TO authenticated
  USING (patient_id = auth.uid())
  WITH CHECK (patient_id = auth.uid());

-- سياسات الأمان لجدول الملفات الطبية
CREATE POLICY "Patients can view own medical records"
  ON medical_records FOR SELECT
  TO authenticated
  USING (patient_id = auth.uid());

CREATE POLICY "Doctors can view their patients' records"
  ON medical_records FOR SELECT
  TO authenticated
  USING (
    doctor_id IN (
      SELECT id FROM doctor_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Doctors can create medical records"
  ON medical_records FOR INSERT
  TO authenticated
  WITH CHECK (
    doctor_id IN (
      SELECT id FROM doctor_profiles WHERE user_id = auth.uid()
    )
  );

-- سياسات الأمان لجدول الروشتات
CREATE POLICY "Patients can view own prescriptions"
  ON prescriptions FOR SELECT
  TO authenticated
  USING (patient_id = auth.uid());

CREATE POLICY "Doctors can view their prescriptions"
  ON prescriptions FOR SELECT
  TO authenticated
  USING (
    doctor_id IN (
      SELECT id FROM doctor_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Doctors can create prescriptions"
  ON prescriptions FOR INSERT
  TO authenticated
  WITH CHECK (
    doctor_id IN (
      SELECT id FROM doctor_profiles WHERE user_id = auth.uid()
    )
  );

-- سياسات الأمان لجدول المراسلات
CREATE POLICY "Users can view own messages"
  ON messages FOR SELECT
  TO authenticated
  USING (sender_id = auth.uid() OR receiver_id = auth.uid());

CREATE POLICY "Users can send messages"
  ON messages FOR INSERT
  TO authenticated
  WITH CHECK (sender_id = auth.uid());

-- إنشاء مستخدم مدير افتراضي
INSERT INTO users (email, password, name, role, is_active, email_verified_at)
VALUES (
  'admin@clinic.com',
  '$2a$10$YourHashedPasswordHere',
  'المدير العام',
  'admin',
  true,
  now()
) ON CONFLICT (email) DO NOTHING;