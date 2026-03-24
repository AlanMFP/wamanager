import { MessageCircle } from 'lucide-react'

export function EmptyChat() {
  return (
    <div className="flex h-full flex-col items-center justify-center bg-muted/30 p-8 text-center">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
        <MessageCircle className="h-10 w-10 text-primary" />
      </div>
      <h2 className="text-xl font-semibold mb-2">WhatsApp Manager</h2>
      <p className="text-muted-foreground max-w-sm">
        Selecione uma conversa na lista ao lado para visualizar as mensagens e gerenciar o atendimento.
      </p>
    </div>
  )
}
