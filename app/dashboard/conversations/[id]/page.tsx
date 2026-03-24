'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import {
    ArrowLeft,
    Send,
    Paperclip,
    MoreVertical,
    Check,
    CheckCheck,
    Clock,
    FileText,
    Mic,
    AlertCircle
} from 'lucide-react'
import type { Message, Conversation, Contact } from '@/lib/types'

// ─── CONFIG ──────────────────────────────────────────────────────────────────
// Nome da instância Evolution — ajuste conforme sua config
const EVOLUTION_INSTANCE = 'testearq'
const EVOLUTION_API_URL   = 'http://host.docker.internal:5678/webhook-test/531121f6-6639-4692-baea-d36172bbd4cb'
// ─────────────────────────────────────────────────────────────────────────────

export default function ConversationDetailPage() {
    const params  = useParams()
    const router  = useRouter()
    const [conversation, setConversation] = useState<Conversation & { contact: Contact } | null>(null)
    const [messages,     setMessages]     = useState<Message[]>([])
    const [newMessage,   setNewMessage]   = useState('')
    const [isLoading,    setIsLoading]    = useState(true)
    const [isSending,    setIsSending]    = useState(false)
    const [sendError,    setSendError]    = useState<string | null>(null)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const supabase = createClient()

    useEffect(() => {
        loadConversation()
        loadMessages()

        const channel = supabase
            .channel(`messages:${params.id}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: `conversation_id=eq.${params.id}`
                },
                (payload) => {
                    setMessages(prev => [...prev, payload.new as Message])
                }
            )
            .subscribe()

        return () => { supabase.removeChannel(channel) }
    }, [params.id])

    useEffect(() => { scrollToBottom() }, [messages])

    const loadConversation = async () => {
        const { data } = await supabase
            .from('conversations')
            .select('*, contact:contacts(*)')
            .eq('id', params.id)
            .single()

        if (data) {
            setConversation(data)
            await supabase
                .from('conversations')
                .update({ unread_count: 0 })
                .eq('id', params.id)
        }
    }

    const loadMessages = async () => {
        const { data } = await supabase
            .from('messages')
            .select('*')
            .eq('conversation_id', params.id)
            .order('timestamp', { ascending: true })

        if (data) setMessages(data)
        setIsLoading(false)
    }

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newMessage.trim() || isSending || !conversation) return

        setIsSending(true)
        setSendError(null)
        const messageContent = newMessage.trim()
        setNewMessage('')

        try {
            // 1. Envia pelo WhatsApp via Evolution API
            const evoResponse = await fetch('/api/send-message', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    instance:   EVOLUTION_INSTANCE,
                    remoteJid:  conversation.contact.phone_number,
                    text:       messageContent,
                })
            })

            if (!evoResponse.ok) {
                const err = await evoResponse.json().catch(() => ({}))
                throw new Error(err.message || 'Erro ao enviar pelo WhatsApp')
            }

            const evoData = await evoResponse.json()

            // 2. Salva no Supabase
            await supabase.from('messages').insert({
                conversation_id:    params.id,
                whatsapp_message_id: evoData?.key?.id ?? null,
                content:            messageContent,
                direction:          'outbound',
                message_type:       'text',
                status:             'sent'
            })

            // 3. Atualiza preview da conversa
            await supabase
                .from('conversations')
                .update({
                    last_message_preview: messageContent,
                    last_message_at:      new Date().toISOString()
                })
                .eq('id', params.id)

        } catch (err: any) {
            setSendError(err.message ?? 'Erro desconhecido')
            // Devolve o texto ao input se falhou
            setNewMessage(messageContent)
        } finally {
            setIsSending(false)
        }
    }

    const updateConversationStatus = async (status: string) => {
        await supabase
            .from('conversations')
            .update({ status })
            .eq('id', params.id)
        setConversation(prev => prev ? { ...prev, status: status as any } : null)
    }

    const getMessageStatusIcon = (status: string) => {
        switch (status) {
            case 'sent':      return <Check      className="h-3 w-3 text-white/60" />
            case 'delivered': return <CheckCheck className="h-3 w-3 text-white/60" />
            case 'read':      return <CheckCheck className="h-3 w-3 text-blue-300"  />
            default:          return <Clock      className="h-3 w-3 text-white/60" />
        }
    }

    const formatMessageTime = (timestamp: string) =>
        new Date(timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

    // ── Loading ──────────────────────────────────────────────────────────────
    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <svg className="animate-spin h-8 w-8 text-emerald-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path  className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
            </div>
        )
    }

    if (!conversation) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">Conversa não encontrada</p>
                <Link href="/dashboard/conversations" className="text-emerald-500 hover:underline mt-2 inline-block">
                    Voltar para conversas
                </Link>
            </div>
        )
    }

    // ── Render ───────────────────────────────────────────────────────────────
    return (
        <div className="h-[calc(100vh-120px)] lg:h-[calc(100vh-48px)] flex flex-col rounded-2xl overflow-hidden
            bg-[#e0e5ec] dark:bg-[#1a1a2e]
            shadow-[8px_8px_16px_#bec3c9,-8px_-8px_16px_#ffffff]
            dark:shadow-[8px_8px_16px_#13131f,-8px_-8px_16px_#21213d]">

            {/* ── Header ── */}
            <div className="flex items-center gap-4 p-4 border-b border-gray-200/50 dark:border-gray-700/50
                bg-[#e0e5ec] dark:bg-[#1a1a2e]">
                <Link href="/dashboard/conversations"
                    className="p-2 rounded-xl hover:bg-white/50 dark:hover:bg-white/10 transition-colors">
                    <ArrowLeft className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                </Link>

                <div className="w-12 h-12 rounded-xl flex-shrink-0
                    bg-gradient-to-br from-emerald-400 to-emerald-600
                    flex items-center justify-center text-white font-bold shadow-md">
                    {conversation.contact?.avatar_url
                        ? <img src={conversation.contact.avatar_url} alt="" className="w-full h-full object-cover rounded-xl" />
                        : conversation.contact?.name?.[0]?.toUpperCase() || conversation.contact?.phone_number?.[0] || '?'
                    }
                </div>

                <div className="flex-1 min-w-0">
                    <h2 className="font-semibold text-gray-700 dark:text-gray-100 truncate">
                        {conversation.contact?.name || conversation.contact?.phone_number}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {conversation.contact?.phone_number}
                    </p>
                </div>

                <select
                    value={conversation.status}
                    onChange={(e) => updateConversationStatus(e.target.value)}
                    className="px-3 py-2 rounded-xl text-sm font-medium
                        bg-[#e0e5ec] dark:bg-[#1a1a2e]
                        shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
                        dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
                        text-gray-700 dark:text-gray-200 focus:outline-none">
                    <option value="open">Aberta</option>
                    <option value="pending">Pendente</option>
                    <option value="resolved">Resolvida</option>
                    <option value="closed">Fechada</option>
                </select>

                <Link href={`/dashboard/contacts/${conversation.contact_id}`}
                    className="p-2 rounded-xl hover:bg-white/50 dark:hover:bg-white/10 transition-colors">
                    <MoreVertical className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                </Link>
            </div>

            {/* ── Messages ── */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4
                bg-gradient-to-b from-gray-100/50 to-gray-200/30
                dark:from-gray-900/30 dark:to-gray-800/20">

                {messages.length === 0
                    ? <div className="text-center py-12">
                        <p className="text-gray-500 dark:text-gray-400">Nenhuma mensagem ainda. Comece a conversa!</p>
                    </div>
                    : messages.map((message) => (
                        <div key={message.id}
                            className={`flex ${message.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[75%] rounded-2xl px-4 py-2
                                ${message.direction === 'outbound'
                                    ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-br-md'
                                    : `bg-[#e0e5ec] dark:bg-[#252540]
                                       shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
                                       dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
                                       text-gray-700 dark:text-gray-100 rounded-bl-md`
                                }`}>

                                {message.message_type === 'audio' && (
                                    <div className="flex items-center gap-2 mb-1">
                                        <Mic className="h-4 w-4" />
                                        <span className="text-sm">Áudio</span>
                                    </div>
                                )}
                                {message.message_type === 'document' && (
                                    <div className="flex items-center gap-2 mb-1">
                                        <FileText className="h-4 w-4" />
                                        <span className="text-sm">Documento</span>
                                    </div>
                                )}
                                {message.content && (
                                    <p className="whitespace-pre-wrap break-words">{message.content}</p>
                                )}

                                <div className={`flex items-center justify-end gap-1 mt-1
                                    ${message.direction === 'outbound' ? 'text-white/70' : 'text-gray-500 dark:text-gray-400'}`}>
                                    <span className="text-xs">{formatMessageTime(message.timestamp)}</span>
                                    {message.direction === 'outbound' && getMessageStatusIcon(message.status)}
                                </div>
                            </div>
                        </div>
                    ))
                }
                <div ref={messagesEndRef} />
            </div>

            {/* ── Error banner ── */}
            {sendError && (
                <div className="mx-4 mb-2 px-4 py-2 rounded-xl bg-red-100 dark:bg-red-900/30
                    text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {sendError}
                </div>
            )}

            {/* ── Input ── */}
            <form onSubmit={handleSendMessage}
                className="p-4 border-t border-gray-200/50 dark:border-gray-700/50 bg-[#e0e5ec] dark:bg-[#1a1a2e]">
                <div className="flex items-center gap-3">
                    <button type="button"
                        className="p-3 rounded-xl
                            bg-[#e0e5ec] dark:bg-[#1a1a2e]
                            shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
                            dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
                            text-gray-500 hover:text-emerald-500 transition-colors">
                        <Paperclip className="h-5 w-5" />
                    </button>

                    <div className="flex-1 rounded-xl p-1
                        bg-[#e0e5ec] dark:bg-[#1a1a2e]
                        shadow-[inset_6px_6px_12px_#bec3c9,inset_-6px_-6px_12px_#ffffff]
                        dark:shadow-[inset_6px_6px_12px_#13131f,inset_-6px_-6px_12px_#21213d]">
                        <input
                            type="text"
                            placeholder="Digite uma mensagem..."
                            value={newMessage}
                            onChange={(e) => { setNewMessage(e.target.value); setSendError(null) }}
                            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) handleSendMessage(e as any) }}
                            className="w-full px-4 py-3 bg-transparent
                                text-gray-700 dark:text-gray-100
                                placeholder:text-gray-400 dark:placeholder:text-gray-500
                                focus:outline-none"
                        />
                    </div>

                    <button type="submit"
                        disabled={!newMessage.trim() || isSending}
                        className="p-3 rounded-xl
                            bg-gradient-to-r from-emerald-500 to-emerald-600 text-white
                            shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
                            dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
                            disabled:opacity-50 disabled:cursor-not-allowed
                            hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200">
                        {isSending
                            ? <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            : <Send className="h-5 w-5" />
                        }
                    </button>
                </div>
            </form>
        </div>
    )
}