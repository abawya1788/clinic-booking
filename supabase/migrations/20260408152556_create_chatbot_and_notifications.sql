/*
  # AI Chatbot and Notification System

  1. New Tables
    - `doctor_bot_settings`
      - Bot configuration per doctor
      - Enable/disable bot, welcome message, working hours

    - `bot_faq`
      - FAQ database for bot auto-responses
      - Question-answer pairs per doctor

    - `conversations`
      - Chat conversation threads
      - Links patient and doctor

    - `messages` (already exists, will be enhanced)
      - Chat messages with bot flag
      - Read/delivered status

    - `notifications` (already exists, will be enhanced)
      - In-app notifications
      - Various types with reference links

  2. Security
    - RLS policies for privacy
    - Users can only access their own conversations

  3. Important Notes
    - Real-time support via Supabase subscriptions
    - Bot responses when doctor offline
    - Notification badges and unread counts
*/

-- Doctor bot settings
CREATE TABLE IF NOT EXISTS doctor_bot_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  is_enabled BOOLEAN DEFAULT false NOT NULL,
  welcome_message TEXT DEFAULT 'مرحباً! كيف يمكنني مساعدتك؟',
  offline_message TEXT DEFAULT 'الدكتور غير متصل حالياً. سيرد عليك قريباً',
  working_hours_start TIME,
  working_hours_end TIME,
  auto_reply_outside_hours BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(doctor_id)
);

-- Bot FAQ database
CREATE TABLE IF NOT EXISTS bot_faq (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  keywords TEXT[],
  is_active BOOLEAN DEFAULT true,
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Conversations
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  last_message TEXT,
  last_message_at TIMESTAMPTZ DEFAULT now(),
  unread_count_patient INTEGER DEFAULT 0,
  unread_count_doctor INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Update messages table structure if needed
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'messages' AND column_name = 'conversation_id'
  ) THEN
    ALTER TABLE messages ADD COLUMN conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'messages' AND column_name = 'status'
  ) THEN
    ALTER TABLE messages ADD COLUMN status VARCHAR(20) DEFAULT 'sent' CHECK (status IN ('sent', 'delivered', 'read'));
  END IF;
END $$;

-- Update notifications table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'notifications' AND column_name = 'action_url'
  ) THEN
    ALTER TABLE notifications ADD COLUMN action_url TEXT;
    ALTER TABLE notifications ADD COLUMN icon VARCHAR(50);
    ALTER TABLE notifications ADD COLUMN priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent'));
  END IF;
END $$;

-- Doctor online status
CREATE TABLE IF NOT EXISTS doctor_online_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  is_online BOOLEAN DEFAULT false,
  last_seen TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(doctor_id)
);

-- Enable RLS
ALTER TABLE doctor_bot_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE bot_faq ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_online_status ENABLE ROW LEVEL SECURITY;

-- Doctor bot settings policies
CREATE POLICY "Doctors can view own bot settings"
  ON doctor_bot_settings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM doctor_profiles
      WHERE doctor_profiles.id = doctor_bot_settings.doctor_id
      AND doctor_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Doctors can update own bot settings"
  ON doctor_bot_settings FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM doctor_profiles
      WHERE doctor_profiles.id = doctor_bot_settings.doctor_id
      AND doctor_profiles.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM doctor_profiles
      WHERE doctor_profiles.id = doctor_bot_settings.doctor_id
      AND doctor_profiles.user_id = auth.uid()
    )
  );

-- Bot FAQ policies
CREATE POLICY "Doctors can manage own FAQ"
  ON bot_faq FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM doctor_profiles
      WHERE doctor_profiles.id = bot_faq.doctor_id
      AND doctor_profiles.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM doctor_profiles
      WHERE doctor_profiles.id = bot_faq.doctor_id
      AND doctor_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Public can view active FAQ"
  ON bot_faq FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Conversations policies
CREATE POLICY "Users can view own conversations"
  ON conversations FOR SELECT
  TO authenticated
  USING (
    auth.uid() = patient_id OR
    EXISTS (
      SELECT 1 FROM doctor_profiles
      WHERE doctor_profiles.id = conversations.doctor_id
      AND doctor_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create conversations"
  ON conversations FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = patient_id OR
    EXISTS (
      SELECT 1 FROM doctor_profiles
      WHERE doctor_profiles.id = doctor_id
      AND doctor_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own conversations"
  ON conversations FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = patient_id OR
    EXISTS (
      SELECT 1 FROM doctor_profiles
      WHERE doctor_profiles.id = conversations.doctor_id
      AND doctor_profiles.user_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() = patient_id OR
    EXISTS (
      SELECT 1 FROM doctor_profiles
      WHERE doctor_profiles.id = conversations.doctor_id
      AND doctor_profiles.user_id = auth.uid()
    )
  );

-- Messages policies (update existing)
DROP POLICY IF EXISTS "Users can view messages they are involved in" ON messages;
CREATE POLICY "Users can view messages they are involved in"
  ON messages FOR SELECT
  TO authenticated
  USING (
    auth.uid() = sender_id OR
    auth.uid() = receiver_id
  );

DROP POLICY IF EXISTS "Users can send messages" ON messages;
CREATE POLICY "Users can send messages"
  ON messages FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update message status"
  ON messages FOR UPDATE
  TO authenticated
  USING (auth.uid() = receiver_id)
  WITH CHECK (auth.uid() = receiver_id);

-- Doctor online status policies
CREATE POLICY "Anyone can view doctor online status"
  ON doctor_online_status FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Doctors can update own status"
  ON doctor_online_status FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM doctor_profiles
      WHERE doctor_profiles.id = doctor_online_status.doctor_id
      AND doctor_profiles.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM doctor_profiles
      WHERE doctor_profiles.id = doctor_online_status.doctor_id
      AND doctor_profiles.user_id = auth.uid()
    )
  );

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_doctor_bot_settings_doctor ON doctor_bot_settings(doctor_id);
CREATE INDEX IF NOT EXISTS idx_bot_faq_doctor ON bot_faq(doctor_id);
CREATE INDEX IF NOT EXISTS idx_conversations_patient ON conversations(patient_id);
CREATE INDEX IF NOT EXISTS idx_conversations_doctor ON conversations(doctor_id);
CREATE INDEX IF NOT EXISTS idx_conversations_updated ON conversations(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_doctor_online_status_doctor ON doctor_online_status(doctor_id);

-- Function to update conversation on new message
CREATE OR REPLACE FUNCTION update_conversation_on_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE conversations
  SET 
    last_message = NEW.message_text,
    last_message_at = NEW.created_at,
    updated_at = NEW.created_at,
    unread_count_patient = CASE 
      WHEN NEW.receiver_id = patient_id THEN unread_count_patient + 1
      ELSE unread_count_patient
    END,
    unread_count_doctor = CASE
      WHEN NEW.receiver_id != patient_id THEN unread_count_doctor + 1
      ELSE unread_count_doctor
    END
  WHERE id = NEW.conversation_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for conversation updates
DROP TRIGGER IF EXISTS update_conversation_on_new_message ON messages;
CREATE TRIGGER update_conversation_on_new_message
  AFTER INSERT ON messages
  FOR EACH ROW
  WHEN (NEW.conversation_id IS NOT NULL)
  EXECUTE FUNCTION update_conversation_on_message();

-- Function to create notification
CREATE OR REPLACE FUNCTION create_notification(
  p_user_id UUID,
  p_title TEXT,
  p_body TEXT,
  p_type TEXT,
  p_action_url TEXT DEFAULT NULL,
  p_icon VARCHAR DEFAULT NULL,
  p_priority VARCHAR DEFAULT 'normal'
)
RETURNS UUID AS $$
DECLARE
  v_notification_id UUID;
BEGIN
  INSERT INTO notifications (user_id, title, body, type, action_url, icon, priority)
  VALUES (p_user_id, p_title, p_body, p_type, p_action_url, p_icon, p_priority)
  RETURNING id INTO v_notification_id;
  
  RETURN v_notification_id;
END;
$$ LANGUAGE plpgsql;
