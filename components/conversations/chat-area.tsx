'use client'

import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Spinner } from '@/components/ui/spinner'
import { Send, Paperclip, Smile, Check, CheckCheck } from 'lucide-react'
import type { Message, ConversationWithContact } from '@/lib/types'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface ChatAreaProps {
  conversation: ConversationWithContact
  messages: Message[]
  isLoading: boolean
  onSendMessage: (content: string) => void
}

function getInitials(name: string | null, phone: string): string {
  if (name) {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
  }
  return phone.slice(-2)
}

function groupMessagesByDate(messages: Message[]): Map<string, Message[]> {
  const groups = new Map<string, Message[]>()
  
  messages.forEach((message) => {
    const date = format(new Date(message.timestamp), 'yyyy-MM-dd')
    const existing = groups.get(date) || []
    groups.set(date, [...existing, message])
  })
  
  return groups
}

function formatDateLabel(dateStr: string): string {
  const date = new Date(dateStr)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  
  if (format(date, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd')) {
    return 'Hoje'
  }
  if (format(date, 'yyyy-MM-dd') === format(yesterday, 'yyyy-MM-dd')) {
    return 'Ontem'
  }
  return format(date, "d 'de' MMMM 'de' yyyy", { locale: ptBR })
}

export function ChatArea({ conversation, messages, isLoading, onSendMessage }: ChatAreaProps) {
  const [newMessage, setNewMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const contact = conversation.contact

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async () => {
    if (!newMessage.trim() || isSending) return
    
    setIsSending(true)
    await onSendMessage(newMessage.trim())
    setNewMessage('')
    setIsSending(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const groupedMessages = groupMessagesByDate(messages)

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border bg-card px-4 py-3">
        <Avatar className="h-10 w-10">
          <AvatarImage src={contact.profile_picture_url || undefined} alt={contact.name || contact.phone_number} />
          <AvatarFallback className="bg-primary/10 text-primary font-medium">
            {getInitials(contact.name, contact.phone_number)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="font-medium truncate">{contact.name || contact.phone_number}</p>
          <p className="text-sm text-muted-foreground">{contact.phone_number}</p>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea ref={scrollRef} className="flex-1 p-4">
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <Spinner className="h-8 w-8" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-muted-foreground">Nenhuma mensagem ainda</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {Array.from(groupedMessages.entries()).map(([date, dayMessages]) => (
              <div key={date} className="flex flex-col gap-2">
                <div className="flex justify-center">
                  <span className="rounded-lg bg-muted px-3 py-1 text-xs text-muted-foreground">
                    {formatDateLabel(date)}
                  </span>
                </div>
                {dayMessages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      'flex',
                      message.direction === 'outbound' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div
                      className={cn(
                        'max-w-[75%] rounded-2xl px-4 py-2',
                        message.direction === 'outbound'
                          ? 'bg-primary text-primary-foreground rounded-br-md'
                          : 'bg-card border border-border rounded-bl-md'
                      )}
                    >
                      <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                      <div className={cn(
                        'flex items-center justify-end gap-1 mt-1',
                        message.direction === 'outbound' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                      )}>
                        <span className="text-xs">
                          {format(new Date(message.timestamp), 'HH:mm')}
                        </span>
                        {message.direction === 'outbound' && (
                          message.read_at ? (
                            <CheckCheck className="h-3.5 w-3.5" />
                          ) : message.delivered_at ? (
                            <CheckCheck className="h-3.5 w-3.5 opacity-50" />
                          ) : (
                            <Check className="h-3.5 w-3.5 opacity-50" />
                          )
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Input */}
      <div className="border-t border-border bg-card p-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground">
            <Smile className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground">
            <Paperclip className="h-5 w-5" />
          </Button>
          <Input
            placeholder="Digite uma mensagem..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1"
            disabled={isSending}
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!newMessage.trim() || isSending}
          >
            {isSending ? <Spinner className="h-4 w-4" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  )
}
