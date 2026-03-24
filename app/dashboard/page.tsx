'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import {
  MessageSquare,
  Users,
  TrendingUp,
  Clock,
  ArrowRight,
  MessageCircle,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'
import type { Conversation, Contact, DashboardStats } from '@/lib/types'

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalConversations: 0,
    openConversations: 0,
    totalContacts: 0,
    messagesThisWeek: 0
  })
  const [recentConversations, setRecentConversations] = useState<(Conversation & { contact: Contact })[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      // Load stats
      const [
        { count: totalConversations },
        { count: openConversations },
        { count: totalContacts },
        { count: messagesThisWeek }
      ] = await Promise.all([
        supabase.from('conversations').select('*', { count: 'exact', head: true }),
        supabase.from('conversations').select('*', { count: 'exact', head: true }).eq('status', 'open'),
        supabase.from('contacts').select('*', { count: 'exact', head: true }),
        supabase.from('messages').select('*', { count: 'exact', head: true })
          .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
      ])

      setStats({
        totalConversations: totalConversations || 0,
        openConversations: openConversations || 0,
        totalContacts: totalContacts || 0,
        messagesThisWeek: messagesThisWeek || 0
      })

      // Load recent conversations
      const { data: conversations } = await supabase
        .from('conversations')
        .select('*, contact:contacts(*)')
        .order('last_message_at', { ascending: false })
        .limit(5)

      setRecentConversations(conversations || [])
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const statsCards = [
    {
      title: 'Total de Conversas',
      value: stats.totalConversations,
      icon: MessageSquare,
      color: 'from-blue-400 to-blue-600'
    },
    {
      title: 'Conversas Abertas',
      value: stats.openConversations,
      icon: Clock,
      color: 'from-amber-400 to-amber-600'
    },
    {
      title: 'Contatos',
      value: stats.totalContacts,
      icon: Users,
      color: 'from-emerald-400 to-emerald-600'
    },
    {
      title: 'Mensagens (7 dias)',
      value: stats.messagesThisWeek,
      icon: TrendingUp,
      color: 'from-purple-400 to-purple-600'
    }
  ]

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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div
            className="
              w-16 h-16 rounded-2xl
              bg-[#e0e5ec] dark:bg-[#1a1a2e]
              shadow-[8px_8px_16px_#bec3c9,-8px_-8px_16px_#ffffff]
              dark:shadow-[8px_8px_16px_#13131f,-8px_-8px_16px_#21213d]
              flex items-center justify-center
            "
          >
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
          <p className="text-gray-500 dark:text-gray-400">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-700 dark:text-gray-100">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400">Bem-vindo ao seu painel de controle</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((card, index) => (
          <div
            key={index}
            className="
              p-6 rounded-2xl
              bg-[#e0e5ec] dark:bg-[#1a1a2e]
              shadow-[8px_8px_16px_#bec3c9,-8px_-8px_16px_#ffffff]
              dark:shadow-[8px_8px_16px_#13131f,-8px_-8px_16px_#21213d]
              transition-all duration-300
              hover:shadow-[12px_12px_24px_#bec3c9,-12px_-12px_24px_#ffffff]
              dark:hover:shadow-[12px_12px_24px_#13131f,-12px_-12px_24px_#21213d]
            "
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{card.title}</p>
                <p className="text-3xl font-bold text-gray-700 dark:text-gray-100">{card.value}</p>
              </div>
              <div className={`p-3 rounded-xl bg-linear-to-br ${card.color} shadow-lg`}>
                <card.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Conversations */}
      <div
        className="
          rounded-2xl p-6
          bg-[#e0e5ec] dark:bg-[#1a1a2e]
          shadow-[8px_8px_16px_#bec3c9,-8px_-8px_16px_#ffffff]
          dark:shadow-[8px_8px_16px_#13131f,-8px_-8px_16px_#21213d]
        "
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-700 dark:text-gray-100">
            Conversas Recentes
          </h2>
          <Link
            href="/dashboard/conversations"
            className="
              flex items-center gap-2 text-sm font-medium
              text-emerald-600 dark:text-emerald-400
              hover:text-emerald-700 dark:hover:text-emerald-300
              transition-colors
            "
          >
            Ver todas
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {recentConversations.length === 0 ? (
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
            <p className="text-gray-500 dark:text-gray-400">Nenhuma conversa ainda</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentConversations.map((conversation) => (
              <Link
                key={conversation.id}
                href={`/dashboard/conversations/${conversation.id}`}
                className="
                  flex items-center gap-4 p-4 rounded-xl
                  bg-[#e0e5ec] dark:bg-[#1a1a2e]
                  shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
                  dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
                  hover:shadow-[6px_6px_12px_#bec3c9,-6px_-6px_12px_#ffffff]
                  dark:hover:shadow-[6px_6px_12px_#13131f,-6px_-6px_12px_#21213d]
                  transition-all duration-200
                "
              >
                {/* Avatar */}
                <div
                  className="
                    w-12 h-12 rounded-xl shrink-0
                    bg-linear-to-br from-emerald-400 to-emerald-600
                    flex items-center justify-center text-white font-bold
                    shadow-md
                  "
                >
                  {conversation.contact?.name?.[0]?.toUpperCase() || 
                   conversation.contact?.phone_number?.[0] || '?'}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-semibold text-gray-700 dark:text-gray-100 truncate">
                      {conversation.contact?.name || conversation.contact?.phone_number}
                    </p>
                    <span className="text-xs text-gray-500 dark:text-gray-400 shrink-0 ml-2">
                      {new Date(conversation.last_message_at).toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                      {conversation.last_message_preview || 'Sem mensagens'}
                    </p>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      {conversation.unread_count > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-white">
                          {conversation.unread_count}
                        </span>
                      )}
                      {getStatusBadge(conversation.status)}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}