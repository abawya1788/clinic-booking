/*
  # Unified Messaging System + Entity Profiles

  ## Summary
  This migration adds a comprehensive unified messaging system supporting:
  1. Laboratory profiles
  2. Pharmacy profiles  
  3. Pharma company profiles
  4. Unified conversations (1-to-1 and group)
  5. Conversation participants
  6. Unified rich messages (text, image, file, prescription, lab_result)
  7. Message attachments
  8. System announcements (admin broadcast)

  ## Security
  - RLS enabled on all tables
  - Users can only access conversations they participate in
*/

-- Laboratory profiles
CREATE TABLE IF NOT EXISTS laboratory_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  license_number text DEFAULT '',
  logo_url text DEFAULT '',
  address text DEFAULT '',
  city text DEFAULT '',
  phone text DEFAULT '',
  email text DEFAULT '',
  description text DEFAULT '',
  services jsonb DEFAULT '[]',
  working_hours jsonb DEFAULT '{}',
  is_verified boolean DEFAULT false,
  is_active boolean DEFAULT true,
  rating numeric(3,2) DEFAULT 0,
  wallet_balance numeric(12,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE laboratory_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Labs own profile access"
  ON laboratory_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Labs can update own profile"
  ON laboratory_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Labs can insert own profile"
  ON laboratory_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Pharmacy profiles
CREATE TABLE IF NOT EXISTS pharmacy_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  license_number text DEFAULT '',
  logo_url text DEFAULT '',
  address text DEFAULT '',
  city text DEFAULT '',
  phone text DEFAULT '',
  email text DEFAULT '',
  description text DEFAULT '',
  services jsonb DEFAULT '[]',
  working_hours jsonb DEFAULT '{}',
  is_verified boolean DEFAULT false,
  is_active boolean DEFAULT true,
  rating numeric(3,2) DEFAULT 0,
  wallet_balance numeric(12,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE pharmacy_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Pharmacies own profile access"
  ON pharmacy_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Pharmacies can update own profile"
  ON pharmacy_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Pharmacies can insert own profile"
  ON pharmacy_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Pharma company profiles
CREATE TABLE IF NOT EXISTS pharma_company_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  registration_number text DEFAULT '',
  logo_url text DEFAULT '',
  address text DEFAULT '',
  city text DEFAULT '',
  phone text DEFAULT '',
  email text DEFAULT '',
  description text DEFAULT '',
  product_categories jsonb DEFAULT '[]',
  is_verified boolean DEFAULT false,
  is_active boolean DEFAULT true,
  wallet_balance numeric(12,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE pharma_company_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Companies own profile access"
  ON pharma_company_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Companies can update own profile"
  ON pharma_company_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Companies can insert own profile"
  ON pharma_company_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Conversation participants (must be created BEFORE unified_conversations for the RLS policy reference)
CREATE TABLE IF NOT EXISTS conversation_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  role text DEFAULT 'member' CHECK (role IN ('admin', 'member', 'readonly')),
  entity_type text DEFAULT 'user',
  display_name text DEFAULT '',
  avatar_url text DEFAULT '',
  joined_at timestamptz DEFAULT now(),
  last_read_at timestamptz DEFAULT now(),
  is_muted boolean DEFAULT false,
  unread_count integer DEFAULT 0,
  UNIQUE(conversation_id, user_id)
);

ALTER TABLE conversation_participants ENABLE ROW LEVEL SECURITY;

-- Unified conversations
CREATE TABLE IF NOT EXISTS unified_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'direct' CHECK (type IN ('direct', 'group', 'broadcast')),
  title text DEFAULT '',
  description text DEFAULT '',
  avatar_url text DEFAULT '',
  created_by uuid REFERENCES users(id),
  last_message_text text DEFAULT '',
  last_message_at timestamptz DEFAULT now(),
  last_message_by uuid REFERENCES users(id),
  is_archived boolean DEFAULT false,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE unified_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their conversations"
  ON unified_conversations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM conversation_participants
      WHERE conversation_id = unified_conversations.id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create conversations"
  ON unified_conversations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Creators can update conversations"
  ON unified_conversations FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

-- Add FK to conversation_participants now that unified_conversations exists
ALTER TABLE conversation_participants 
  ADD CONSTRAINT fk_conv_participants_conversation 
  FOREIGN KEY (conversation_id) REFERENCES unified_conversations(id) ON DELETE CASCADE;

-- RLS policies for conversation_participants
CREATE POLICY "Users can view participants in their conversations"
  ON conversation_participants FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM conversation_participants cp2
      WHERE cp2.conversation_id = conversation_participants.conversation_id
      AND cp2.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can join conversations"
  ON conversation_participants FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM unified_conversations
      WHERE id = conversation_id AND created_by = auth.uid()
    )
  );

CREATE POLICY "Users can update own participation"
  ON conversation_participants FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Unified messages
CREATE TABLE IF NOT EXISTS unified_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid REFERENCES unified_conversations(id) ON DELETE CASCADE,
  sender_id uuid REFERENCES users(id) ON DELETE SET NULL,
  sender_entity_type text DEFAULT 'user',
  content text DEFAULT '',
  content_type text DEFAULT 'text' CHECK (content_type IN ('text', 'image', 'file', 'prescription', 'lab_result', 'voice', 'location', 'system', 'product_catalog')),
  metadata jsonb DEFAULT '{}',
  reply_to_id uuid REFERENCES unified_messages(id),
  is_edited boolean DEFAULT false,
  edited_at timestamptz,
  is_deleted boolean DEFAULT false,
  is_system boolean DEFAULT false,
  read_by jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE unified_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view messages"
  ON unified_messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM conversation_participants
      WHERE conversation_id = unified_messages.conversation_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Participants can send messages"
  ON unified_messages FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM conversation_participants
      WHERE conversation_id = unified_messages.conversation_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Senders can update own messages"
  ON unified_messages FOR UPDATE
  TO authenticated
  USING (auth.uid() = sender_id)
  WITH CHECK (auth.uid() = sender_id);

-- Message attachments
CREATE TABLE IF NOT EXISTS message_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid REFERENCES unified_messages(id) ON DELETE CASCADE,
  file_name text NOT NULL DEFAULT '',
  file_url text NOT NULL DEFAULT '',
  file_type text DEFAULT '',
  file_size bigint DEFAULT 0,
  thumbnail_url text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE message_attachments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view attachments"
  ON message_attachments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM unified_messages um
      JOIN conversation_participants cp ON cp.conversation_id = um.conversation_id
      WHERE um.id = message_attachments.message_id
      AND cp.user_id = auth.uid()
    )
  );

CREATE POLICY "Senders can add attachments"
  ON message_attachments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM unified_messages
      WHERE id = message_id AND sender_id = auth.uid()
    )
  );

-- System announcements
CREATE TABLE IF NOT EXISTS system_announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  type text DEFAULT 'info' CHECK (type IN ('info', 'warning', 'success', 'urgent')),
  target_roles jsonb DEFAULT '["admin","clinic","doctor","patient"]',
  is_active boolean DEFAULT true,
  show_until timestamptz,
  created_by uuid REFERENCES users(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE system_announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view active announcements"
  ON system_announcements FOR SELECT
  TO authenticated
  USING (is_active = true AND (show_until IS NULL OR show_until > now()));

CREATE POLICY "Admins can create announcements"
  ON system_announcements FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Admins can update announcements"
  ON system_announcements FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_unified_messages_conversation ON unified_messages(conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_conv_participants_user ON conversation_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_conv_participants_conv ON conversation_participants(conversation_id);
CREATE INDEX IF NOT EXISTS idx_unified_conversations_updated ON unified_conversations(updated_at DESC);
