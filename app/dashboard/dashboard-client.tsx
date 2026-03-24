'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ConversationList } from '@/components/conversations/conversation-list'
import { ChatArea } from '@/components/conversations/chat-area'
import { ContactPanel } from '@/components/conversations/contact-panel'
import { EmptyChat } from '@/components/conversations/empty-chat'
import { SidebarHeader } from '@/components/conversations/sidebar-header'
import { Button } from '@/components/ui/button'
import { PanelRightOpen, PanelRightClose } from 'lucide-react'
import type { ConversationWithContact, Message, ConversationStatus } from '@/lib/types'
import { useIsMobile } from '@/components/ui/use-mobile'

interface DashboardClientProps {
  initialConversations: ConversationWithContact[]
  userEmail: string
}

export function DashboardClient({ initialConversations, userEmail }: DashboardClientProps) {
  const [conversations, setConversations] = useState(initialConversations)
  const [selectedConversation, setSelectedConversation] = useState<ConversationWithContact | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showContactPanel, setShowContactPanel] = useState(false)
  const isMobile = useIsMobile()
  const supabase = createClient()

  const fetchMessages = useCallback(async (conversationId: string) => {
    setIsLoadingMessages(true)
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('timestamp', { ascending: true })
    
    setMessages(data || [])
    setIsLoadingMessages(false)
  }, [supabase])

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.id)
    }
  }, [selectedConversation, fetchMessages])

  // Real-time subscription for new messages
  useEffect(() => {
    if (!selectedConversation) return

    const channel = supabase
      .channel(`messages:${selectedConversation.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${selectedConversation.id}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [selectedConversation, supabase])

  // Real-time subscription for conversation updates
  useEffect(() => {
    const channel = supabase
      .channel('conversations')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations',
        },
        async () => {
          // Refetch conversations on any change
          const { data } = await supabase
            .from('conversations')
            .select(`*, contact:contacts(*)`)
            .order('last_message_at', { ascending: false, nullsFirst: false })
          
          if (data) {
            setConversations(data as ConversationWithContact[])
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase])

  const handleSelectConversation = (conversation: ConversationWithContact) => {
    setSelectedConversation(conversation)
    if (isMobile) {
      setShowContactPanel(false)
    }
  }

  const handleSendMessage = async (content: string) => {
    if (!selectedConversation) return

    const { data: newMessage } = await supabase
      .from('messages')
      .insert({
        conversation_id: selectedConversation.id,
        content,
        direction: 'outbound',
        message_type: 'text',
        timestamp: new Date().toISOString(),
      })
      .select()
      .single()

    if (newMessage) {
      // Update conversation preview
      await supabase
        .from('conversations')
        .update({
          last_message_at: new Date().toISOString(),
          last_message_preview: content,
        })
        .eq('id', selectedConversation.id)
    }
  }

  const handleStatusChange = async (status: ConversationStatus) => {
    if (!selectedConversation) return

    await supabase
      .from('conversations')
      .update({ status })
      .eq('id', selectedConversation.id)

    setSelectedConversation((prev) => prev ? { ...prev, status } : null)
    setConversations((prev) =>
      prev.map((c) => (c.id === selectedConversation.id ? { ...c, status } : c))
    )
  }

  const filteredConversations = conversations.filter((conv) => {
    if (!searchQuery) return true
    const search = searchQuery.toLowerCase()
    return (
      conv.contact.name?.toLowerCase().includes(search) ||
      conv.contact.phone_number.includes(search) ||
      conv.last_message_preview?.toLowerCase().includes(search)
    )
  })

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <div className={`flex flex-col border-r border-border bg-card ${isMobile && selectedConversation ? 'hidden' : 'w-full md:w-80 lg:w-96'}`}>
        <SidebarHeader
          userEmail={userEmail}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <ConversationList
          conversations={filteredConversations}
          selectedId={selectedConversation?.id}
          onSelect={handleSelectConversation}
        />
      </div>

      {/* Chat Area */}
      <div className={`flex-1 flex flex-col ${isMobile && !selectedConversation ? 'hidden' : ''}`}>
        {selectedConversation ? (
          <>
            {/* Mobile back button */}
            {isMobile && (
              <div className="flex items-center gap-2 border-b border-border bg-card px-2 py-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedConversation(null)}
                >
                  Voltar
                </Button>
              </div>
            )}
            <div className="flex flex-1 overflow-hidden">
              <div className="flex-1">
                <ChatArea
                  conversation={selectedConversation}
                  messages={messages}
                  isLoading={isLoadingMessages}
                  onSendMessage={handleSendMessage}
                />
              </div>
              
              {/* Contact Panel Toggle Button */}
              {!isMobile && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-4 top-20 z-10"
                  onClick={() => setShowContactPanel(!showContactPanel)}
                >
                  {showContactPanel ? (
                    <PanelRightClose className="h-5 w-5" />
                  ) : (
                    <PanelRightOpen className="h-5 w-5" />
                  )}
                </Button>
              )}
              
              {/* Contact Panel */}
              {showContactPanel && !isMobile && (
                <div className="w-80 border-l border-border">
                  <ContactPanel
                    conversation={selectedConversation}
                    onStatusChange={handleStatusChange}
                    onClose={() => setShowContactPanel(false)}
                  />
                </div>
              )}
            </div>
          </>
        ) : (
          <EmptyChat />
        )}
      </div>
    </div>
  )
}
