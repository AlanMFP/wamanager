'use client'

import { useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Phone, Mail, Calendar, FileText, Tag, X } from 'lucide-react'
import type { ConversationWithContact, ConversationStatus } from '@/lib/types'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface ContactPanelProps {
  conversation: ConversationWithContact
  onStatusChange: (status: ConversationStatus) => void
  onClose: () => void
}

function getInitials(name: string | null, phone: string): string {
  if (name) {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
  }
  return phone.slice(-2)
}

const statusLabels: Record<ConversationStatus, string> = {
  open: 'Aberto',
  pending: 'Pendente',
  resolved: 'Resolvido',
  closed: 'Fechado',
}

export function ContactPanel({ conversation, onStatusChange, onClose }: ContactPanelProps) {
  const [notes, setNotes] = useState(conversation.contact.notes || '')
  const contact = conversation.contact

  return (
    <div className="flex h-full flex-col bg-card">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 className="font-semibold">Detalhes do Contato</h3>
        <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4">
          {/* Avatar and Name */}
          <div className="flex flex-col items-center text-center">
            <Avatar className="h-20 w-20 mb-3">
              <AvatarImage src={contact.profile_picture_url || undefined} alt={contact.name || contact.phone_number} />
              <AvatarFallback className="bg-primary/10 text-primary text-2xl font-medium">
                {getInitials(contact.name, contact.phone_number)}
              </AvatarFallback>
            </Avatar>
            <h2 className="text-lg font-semibold">{contact.name || 'Sem nome'}</h2>
            <p className="text-sm text-muted-foreground">{contact.phone_number}</p>
          </div>

          <Separator className="my-4" />

          {/* Status */}
          <div className="mb-4">
            <label className="text-sm font-medium mb-2 block">Status da Conversa</label>
            <Select value={conversation.status} onValueChange={(v) => onStatusChange(v as ConversationStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(statusLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator className="my-4" />

          {/* Contact Info */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium">Informações</h4>
            
            <div className="flex items-center gap-3 text-sm">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span>{contact.phone_number}</span>
            </div>
            
            {contact.email && (
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{contact.email}</span>
              </div>
            )}
            
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>
                Criado em {format(new Date(contact.created_at), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </span>
            </div>
          </div>

          {/* Tags */}
          {contact.tags && contact.tags.length > 0 && (
            <>
              <Separator className="my-4" />
              <div>
                <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Tags
                </h4>
                <div className="flex flex-wrap gap-2">
                  {contact.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </>
          )}

          <Separator className="my-4" />

          {/* Notes */}
          <div>
            <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Notas
            </h4>
            <Textarea
              placeholder="Adicione notas sobre este contato..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}
