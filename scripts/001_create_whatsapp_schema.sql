-- ============================================================
-- WhatsApp Manager - Schema para Supabase
-- ============================================================

-- Habilitar extensão UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABELA: contacts
-- Armazena os contatos do WhatsApp
-- ============================================================
CREATE TABLE IF NOT EXISTS contacts (
  id            UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  phone_number  TEXT UNIQUE NOT NULL,
  name          TEXT,
  avatar_url    TEXT,
  notes         TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABELA: conversations
-- Cada conversa é vinculada a um contato
-- ============================================================
CREATE TABLE IF NOT EXISTS conversations (
  id                    UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  contact_id            UUID REFERENCES contacts(id) ON DELETE CASCADE,
  status                TEXT DEFAULT 'open'
                          CHECK (status IN ('open', 'pending', 'resolved', 'closed')),
  last_message_at       TIMESTAMPTZ DEFAULT NOW(),
  last_message_preview  TEXT,
  unread_count          INTEGER DEFAULT 0,
  assigned_to           UUID REFERENCES auth.users(id),
  tags                  TEXT[],
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABELA: messages
-- Mensagens individuais de cada conversa
-- ============================================================
CREATE TABLE IF NOT EXISTS messages (
  id                    UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  conversation_id       UUID REFERENCES conversations(id) ON DELETE CASCADE,
  whatsapp_message_id   TEXT UNIQUE,
  content               TEXT,
  direction             TEXT NOT NULL
                          CHECK (direction IN ('inbound', 'outbound')),
  message_type          TEXT DEFAULT 'text'
                          CHECK (message_type IN (
                            'text', 'image', 'audio', 'video',
                            'document', 'location', 'sticker', 'reaction'
                          )),
  media_url             TEXT,
  status                TEXT DEFAULT 'sent'
                          CHECK (status IN ('sent', 'delivered', 'read', 'failed')),
  metadata              JSONB DEFAULT '{}',
  timestamp             TIMESTAMPTZ DEFAULT NOW(),
  created_at            TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ÍNDICES para performance
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_conversations_contact_id
  ON conversations(contact_id);
CREATE INDEX IF NOT EXISTS idx_conversations_status
  ON conversations(status);
CREATE INDEX IF NOT EXISTS idx_conversations_last_message_at
  ON conversations(last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id
  ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_timestamp
  ON messages(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_messages_whatsapp_id
  ON messages(whatsapp_message_id);
CREATE INDEX IF NOT EXISTS idx_contacts_phone
  ON contacts(phone_number);

-- ============================================================
-- TRIGGER: atualiza updated_at automaticamente
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE 'plpgsql';

DROP TRIGGER IF EXISTS update_contacts_updated_at ON contacts;
CREATE TRIGGER update_contacts_updated_at
  BEFORE UPDATE ON contacts
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_conversations_updated_at ON conversations;
CREATE TRIGGER update_conversations_updated_at
  BEFORE UPDATE ON conversations
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Políticas: apenas usuários logados têm acesso total
DROP POLICY IF EXISTS "Authenticated full access on contacts" ON contacts;
CREATE POLICY "Authenticated full access on contacts"
  ON contacts FOR ALL
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated full access on conversations" ON conversations;
CREATE POLICY "Authenticated full access on conversations"
  ON conversations FOR ALL
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated full access on messages" ON messages;
CREATE POLICY "Authenticated full access on messages"
  ON messages FOR ALL
  USING (auth.role() = 'authenticated');
