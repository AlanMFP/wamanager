-- ============================================================
-- DADOS DE EXEMPLO para teste
-- ============================================================

-- Inserir contatos
INSERT INTO contacts (phone_number, name) VALUES
  ('+5521999990001', 'João Silva'),
  ('+5521999990002', 'Maria Santos'),
  ('+5521999990003', 'Pedro Costa'),
  ('+5521999990004', 'Ana Oliveira'),
  ('+5521999990005', 'Carlos Mendes')
ON CONFLICT (phone_number) DO NOTHING;

-- Inserir conversas
INSERT INTO conversations (contact_id, status, last_message_preview, unread_count)
SELECT id, 'open', 'Olá, preciso de ajuda com meu pedido!', 3
FROM contacts WHERE phone_number = '+5521999990001'
ON CONFLICT DO NOTHING;

INSERT INTO conversations (contact_id, status, last_message_preview, unread_count)
SELECT id, 'pending', 'Aguardando retorno sobre o orçamento...', 1
FROM contacts WHERE phone_number = '+5521999990002'
ON CONFLICT DO NOTHING;

INSERT INTO conversations (contact_id, status, last_message_preview, unread_count)
SELECT id, 'resolved', 'Obrigado pelo atendimento!', 0
FROM contacts WHERE phone_number = '+5521999990003'
ON CONFLICT DO NOTHING;

INSERT INTO conversations (contact_id, status, last_message_preview, unread_count)
SELECT id, 'open', 'Vocês têm esse produto em estoque?', 2
FROM contacts WHERE phone_number = '+5521999990004'
ON CONFLICT DO NOTHING;

INSERT INTO conversations (contact_id, status, last_message_preview, unread_count)
SELECT id, 'closed', 'Até a próxima!', 0
FROM contacts WHERE phone_number = '+5521999990005'
ON CONFLICT DO NOTHING;

-- Inserir mensagens para João Silva
INSERT INTO messages (conversation_id, content, direction, message_type, timestamp)
SELECT
  conv.conv_id,
  msg.content,
  msg.direction,
  'text',
  NOW() - (msg.minutes_ago || ' minutes')::INTERVAL
FROM (
  SELECT conversations.id AS conv_id FROM conversations
  JOIN contacts ON contacts.id = conversations.contact_id
  WHERE contacts.phone_number = '+5521999990001'
  LIMIT 1
) conv
CROSS JOIN (VALUES
  ('Olá, boa tarde!', 'inbound', 60),
  ('Olá! Como posso ajudar?', 'outbound', 58),
  ('Fiz um pedido ontem e ainda não recebi confirmação', 'inbound', 55),
  ('Qual o número do pedido?', 'outbound', 53),
  ('Pedido #12345', 'inbound', 50),
  ('Verificando... um momento por favor.', 'outbound', 48),
  ('O pedido está em processamento e deve ser enviado hoje.', 'outbound', 45),
  ('Ótimo, obrigado!', 'inbound', 43),
  ('Olá, preciso de ajuda com meu pedido!', 'inbound', 5)
) AS msg(content, direction, minutes_ago);

-- Inserir mensagens para Maria Santos
INSERT INTO messages (conversation_id, content, direction, message_type, timestamp)
SELECT
  conv.conv_id,
  msg.content,
  msg.direction,
  'text',
  NOW() - (msg.minutes_ago || ' minutes')::INTERVAL
FROM (
  SELECT conversations.id AS conv_id FROM conversations
  JOIN contacts ON contacts.id = conversations.contact_id
  WHERE contacts.phone_number = '+5521999990002'
  LIMIT 1
) conv
CROSS JOIN (VALUES
  ('Olá, gostaria de um orçamento', 'inbound', 120),
  ('Claro! Para qual serviço?', 'outbound', 118),
  ('Manutenção preventiva', 'inbound', 115),
  ('Certo, vou preparar o orçamento.', 'outbound', 110),
  ('Aguardando retorno sobre o orçamento...', 'inbound', 30)
) AS msg(content, direction, minutes_ago);

-- Inserir mensagens para Pedro Costa
INSERT INTO messages (conversation_id, content, direction, message_type, timestamp)
SELECT
  conv.conv_id,
  msg.content,
  msg.direction,
  'text',
  NOW() - (msg.minutes_ago || ' minutes')::INTERVAL
FROM (
  SELECT conversations.id AS conv_id FROM conversations
  JOIN contacts ON contacts.id = conversations.contact_id
  WHERE contacts.phone_number = '+5521999990003'
  LIMIT 1
) conv
CROSS JOIN (VALUES
  ('Bom dia!', 'inbound', 180),
  ('Bom dia! Em que posso ajudar?', 'outbound', 178),
  ('Meu problema foi resolvido, muito obrigado!', 'inbound', 170),
  ('Que bom! Ficamos à disposição.', 'outbound', 168),
  ('Obrigado pelo atendimento!', 'inbound', 165)
) AS msg(content, direction, minutes_ago);
