'use client'

import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { ConversationWithContact } from '@/lib/types'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface ConversationListProps {
  conversations: ConversationWithContact[]
  selectedId?: string
  onSelect: (conversation: ConversationWithContact) => void
}

const statusColors: Record<string, string> = {
  open: 'bg-green-500',
  pending: 'bg-yellow-500',
  resolved: 'bg-blue-500',
  closed: 'bg-gray-400',
}

const statusLabels: Record<string, string> = {
  open: 'Aberto',
  pending: 'Pendente',
  resolved: 'Resolvido',
  closed: 'Fechado',
}

function getInitials(name: string | null, phone: string): string {
  if (name) {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
  }
  return phone.slice(-2)
}

export function ConversationList({ conversations, selectedId, onSelect }: ConversationListProps) {
  if (conversations.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-4 text-center">
        <p className="text-muted-foreground">Nenhuma conversa encontrada</p>
      </div>
    )
  }

  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col">
        {conversations.map((conversation) => {
          const contact = conversation.contact
          const isSelected = conversation.id === selectedId
          const lastMessageTime = conversation.last_message_at
            ? formatDistanceToNow(new Date(conversation.last_message_at), {
                addSuffix: true,
                locale: ptBR,
              })
            : null

          return (
            <button
              key={conversation.id}
              onClick={() => onSelect(conversation)}
              className={cn(
                'flex items-start gap-3 p-4 text-left transition-colors hover:bg-muted/50 border-b border-border',
                isSelected && 'bg-muted'
              )}
            >
              <Avatar className="h-12 w-12 shrink-0">
                <AvatarImage src={contact.profile_picture_url || undefined} alt={contact.name || contact.phone_number} />
                <AvatarFallback className="bg-primary/10 text-primary font-medium">
                  {getInitials(contact.name, contact.phone_number)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium truncate">
                    {contact.name || contact.phone_number}
                  </p>
                  {lastMessageTime && (
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {lastMessageTime}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground truncate mt-0.5">
                  {conversation.last_message_preview || 'Sem mensagens'}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <div className="flex items-center gap-1.5">
                    <div className={cn('h-2 w-2 rounded-full', statusColors[conversation.status])} />
                    <span className="text-xs text-muted-foreground">
                      {statusLabels[conversation.status]}
                    </span>
                  </div>
                  {conversation.unread_count > 0 && (
                    <Badge variant="default" className="h-5 min-w-5 px-1.5 text-xs">
                      {conversation.unread_count}
                    </Badge>
                  )}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </ScrollArea>
  )
}
