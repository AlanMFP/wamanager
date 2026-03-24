// lib/types.ts

export interface Contact {
  id: string
  phone_number: string
  name: string | null
  avatar_url: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Conversation {
  id: string
  contact_id: string
  contact?: Contact
  status: 'open' | 'pending' | 'resolved' | 'closed'
  last_message_at: string
  last_message_preview: string | null
  unread_count: number
  assigned_to: string | null
  tags: string[]
  created_at: string
  updated_at: string
}

export interface Message {
  id: string
  conversation_id: string
  whatsapp_message_id: string | null
  content: string | null
  direction: 'inbound' | 'outbound'
  message_type: 'text' | 'image' | 'audio' | 'video' | 'document' | 'location' | 'sticker' | 'reaction'
  media_url: string | null
  status: 'sent' | 'delivered' | 'read' | 'failed'
  metadata: Record<string, any>
  timestamp: string
  created_at: string
}

export interface DashboardStats {
  totalConversations: number
  openConversations: number
  totalContacts: number
  messagesThisWeek: number
}