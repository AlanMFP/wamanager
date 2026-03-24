'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import {
    Search,
    Filter,
    MessageCircle,
    Clock,
    CheckCircle2,
    XCircle,
    AlertCircle
} from 'lucide-react'
import type { Conversation, Contact } from '@/lib/types'

type ConversationWithContact = Conversation & { contact: Contact }

const statusFilters = [
    { value: 'all', label: 'Todas', icon: MessageCircle },
    { value: 'open', label: 'Abertas', icon: Clock },
    { value: 'pending', label: 'Pendentes', icon: AlertCircle },
    { value: 'resolved', label: 'Resolvidas', icon: CheckCircle2 },
    { value: 'closed', label: 'Fechadas', icon: XCircle },
]

export default function ConversationsPage() {
    const [conversations, setConversations] = useState<ConversationWithContact[]>([])
    const [filteredConversations, setFilteredConversations] = useState<ConversationWithContact[]>([])
    const [searchQuery, setSearchQuery] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [isLoading, setIsLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        loadConversations()
    }, [])

    useEffect(() => {
        filterConversations()
    }, [conversations, searchQuery, statusFilter])

    const loadConversations = async () => {
        const { data, error } = await supabase
            .from('conversations')
            .select('*, contact:contacts(*)')
            .order('last_message_at', { ascending: false })

        if (!error && data) {
            setConversations(data)
        }
        setIsLoading(false)
    }

    const filterConversations = () => {
        let filtered = [...conversations]

        if (statusFilter !== 'all') {
            filtered = filtered.filter(c => c.status === statusFilter)
        }

        if (searchQuery) {
            filtered = filtered.filter(c =>
                c.contact?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                c.contact?.phone_number?.includes(searchQuery) ||
                c.last_message_preview?.toLowerCase().includes(searchQuery.toLowerCase())
            )
        }

        setFilteredConversations(filtered)
    }

    const getStatusBadge = (status: string) => {
        const styles = {
            open: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
            pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
            resolved: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
            closed: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
        }
        const labels = {
            open: 'Aberta',
            pending: 'Pendente',
            resolved: 'Resolvida',
            closed: 'Fechada'
        }
        return (
            <span className={`px-2 py-1 rounded-lg text-xs font-medium ${styles[status as keyof typeof styles]}`}>
                {labels[status as keyof typeof labels]}
            </span>
        )
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        const now = new Date()
        const diffTime = Math.abs(now.getTime() - date.getTime())
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

        if (diffDays === 0) {
            return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        } else if (diffDays === 1) {
            return 'Ontem'
        } else if (diffDays < 7) {
            return date.toLocaleDateString('pt-BR', { weekday: 'short' })
        } else {
            return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
        }
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-700 dark:text-gray-100">Conversas</h1>
                <p className="text-gray-500 dark:text-gray-400">Gerencie todas as suas conversas do WhatsApp</p>
            </div>

            {/* Search and Filters */}
            <div
                className="
          p-4 rounded-2xl space-y-4
          bg-[#e0e5ec] dark:bg-[#1a1a2e]
          shadow-[8px_8px_16px_#bec3c9,-8px_-8px_16px_#ffffff]
          dark:shadow-[8px_8px_16px_#13131f,-8px_-8px_16px_#21213d]
        "
            >
                {/* Search Input */}
                <div
                    className="
            relative rounded-xl p-1
            bg-[#e0e5ec] dark:bg-[#1a1a2e]
            shadow-[inset_6px_6px_12px_#bec3c9,inset_-6px_-6px_12px_#ffffff]
            dark:shadow-[inset_6px_6px_12px_#13131f,inset_-6px_-6px_12px_#21213d]
          "
                >
                    <div className="flex items-center">
                        <Search className="ml-4 h-5 w-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar por nome, telefone ou mensagem..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="
                w-full px-4 py-3 bg-transparent
                text-gray-700 dark:text-gray-100
                placeholder:text-gray-400 dark:placeholder:text-gray-500
                focus:outline-none"
                        />
                    </div>
                </div>

                {/* Status Filters */}
                <div className="flex flex-wrap gap-2">
                    {statusFilters.map((filter) => (
                        <button
                            key={filter.value}
                            onClick={() => setStatusFilter(filter.value)}
                            className={`
                flex items-center gap-2 px-4 py-2 rounded-xl
                font-medium text-sm transition-all duration-200
                ${statusFilter === filter.value
                                    ? 'bg-linear-to-r from-emerald-500 to-emerald-600 text-white shadow-lg'
                                    : `
                    text-gray-600 dark:text-gray-300
                    bg-[#e0e5ec] dark:bg-[#1a1a2e]
                    shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
                    dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
                    hover:shadow-[2px_2px_4px_#bec3c9,-2px_-2px_4px_#ffffff]
                    dark:hover:shadow-[2px_2px_4px_#13131f,-2px_-2px_4px_#21213d]`
                                }
                                `}
                        >
                            <filter.icon className="h-4 w-4" />
                            {filter.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Conversations List */}
            <div
                className="
          rounded-2xl overflow-hidden
          bg-[#e0e5ec] dark:bg-[#1a1a2e]
          shadow-[8px_8px_16px_#bec3c9,-8px_-8px_16px_#ffffff]
          dark:shadow-[8px_8px_16px_#13131f,-8px_-8px_16px_#21213d]
        "
            >
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <svg
                            className="animate-spin h-8 w-8 text-emerald-500"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                        >
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                    </div>
                ) : filteredConversations.length === 0 ? (
                    <div className="text-center py-12">
                        <div
                            className="
                mx-auto w-16 h-16 rounded-2xl mb-4
                bg-[#e0e5ec] dark:bg-[#1a1a2e]
                shadow-[inset_4px_4px_8px_#bec3c9,inset_-4px_-4px_8px_#ffffff]
                dark:shadow-[inset_4px_4px_8px_#13131f,inset_-4px_-4px_8px_#21213d]
                flex items-center justify-center
              "
                        >
                            <MessageCircle className="h-8 w-8 text-gray-400" />
                        </div>
                        <p className="text-gray-500 dark:text-gray-400">
                            {searchQuery || statusFilter !== 'all'
                                ? 'Nenhuma conversa encontrada'
                                : 'Nenhuma conversa ainda'}
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200/50 dark:divide-gray-700/50">
                        {filteredConversations.map((conversation) => (
                            <Link
                                key={conversation.id}
                                href={`/dashboard/conversations/${conversation.id}`}
                                className="
                  flex items-center gap-4 p-4
                  hover:bg-white/30 dark:hover:bg-white/5
                  transition-colors duration-200
                "
                            >
                                {/* Avatar */}
                                <div className="relative">
                                    <div
                                        className="
                      w-14 h-14 rounded-xl shrink-0
                      bg-linear-to-br from-emerald-400 to-emerald-600
                      flex items-center justify-center text-white font-bold text-lg
                      shadow-md
                    "
                                    >
                                        {conversation.contact?.avatar_url ? (
                                            <img
                                                src={conversation.contact.avatar_url}
                                                alt=""
                                                className="w-full h-full object-cover rounded-xl"
                                            />
                                        ) : (
                                            conversation.contact?.name?.[0]?.toUpperCase() ||
                                            conversation.contact?.phone_number?.[0] || '?'
                                        )}
                                    </div>
                                    {conversation.unread_count > 0 && (
                                        <span
                                            className="
                        absolute -top-1 -right-1 w-5 h-5 rounded-full
                        bg-red-500 text-white text-xs font-bold
                        flex items-center justify-center"
                                        >
                                            {conversation.unread_count > 9 ? '9+' : conversation.unread_count}
                                        </span>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <p className="font-semibold text-gray-700 dark:text-gray-100 truncate">
                                            {conversation.contact?.name || conversation.contact?.phone_number}
                                        </p>
                                        <span className="text-xs text-gray-500 dark:text-gray-400 shrink-0 ml-2">
                                            {formatDate(conversation.last_message_at)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                                            {conversation.last_message_preview || 'Sem mensagens'}
                                        </p>
                                        {getStatusBadge(conversation.status)}
                                    </div>
                                    {conversation.tags && conversation.tags.length > 0 && (
                                        <div className="flex gap-1 mt-2">
                                            {conversation.tags.slice(0, 3).map((tag, idx) => (
                                                <span
                                                    key={idx}
                                                    className="px-2 py-0.5 rounded text-xs bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}