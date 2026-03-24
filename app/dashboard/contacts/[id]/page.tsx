'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import {
    ArrowLeft,
    Phone,
    MessageSquare,
    Edit3,
    Trash2,
    Save,
    X,
    Calendar,
    Clock
} from 'lucide-react'
import type { Contact, Conversation } from '@/lib/types'

export default function ContactDetailPage() {
    const params = useParams()
    const router = useRouter()
    const [contact, setContact] = useState<Contact | null>(null)
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [isEditing, setIsEditing] = useState(false)
    const [editData, setEditData] = useState({ name: '', notes: '' })
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const supabase = createClient()

    useEffect(() => {
        loadContact()
        loadConversations()
    }, [params.id])

    const loadContact = async () => {
        const { data } = await supabase
            .from('contacts')
            .select('*')
            .eq('id', params.id)
            .single()

        if (data) {
            setContact(data)
            setEditData({ name: data.name || '', notes: data.notes || '' })
        }
        setIsLoading(false)
    }

    const loadConversations = async () => {
        const { data } = await supabase
            .from('conversations')
            .select('*')
            .eq('contact_id', params.id)
            .order('last_message_at', { ascending: false })

        if (data) {
            setConversations(data)
        }
    }

    const handleSave = async () => {
        setIsSaving(true)
        const { error } = await supabase
            .from('contacts')
            .update({
                name: editData.name || null,
                notes: editData.notes || null,
                updated_at: new Date().toISOString()
            })
            .eq('id', params.id)

        if (!error) {
            setContact(prev => prev ? { ...prev, name: editData.name || null, notes: editData.notes || null } : null)
            setIsEditing(false)
        }
        setIsSaving(false)
    }

    const handleDelete = async () => {
        const { error } = await supabase
            .from('contacts')
            .delete()
            .eq('id', params.id)

        if (!error) {
            router.push('/dashboard/contacts')
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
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
        )
    }

    if (!contact) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">Contato não encontrado</p>
                <Link href="/dashboard/contacts" className="text-emerald-500 hover:underline mt-2 inline-block">
                    Voltar para contatos
                </Link>
            </div>
        )
    }

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link
                    href="/dashboard/contacts"
                    className="
            p-2 rounded-xl
            bg-[#e0e5ec] dark:bg-[#1a1a2e]
            shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
            dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
            hover:shadow-[2px_2px_4px_#bec3c9,-2px_-2px_4px_#ffffff]
            dark:hover:shadow-[2px_2px_4px_#13131f,-2px_-2px_4px_#21213d]
            transition-all duration-200
          "
                >
                    <ArrowLeft className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                </Link>
                <h1 className="text-2xl font-bold text-gray-700 dark:text-gray-100">
                    Detalhes do Contato
                </h1>
            </div>

            {/* Contact Card */}
            <div
                className="
          p-6 rounded-2xl
          bg-[#e0e5ec] dark:bg-[#1a1a2e]
          shadow-[8px_8px_16px_#bec3c9,-8px_-8px_16px_#ffffff]
          dark:shadow-[8px_8px_16px_#13131f,-8px_-8px_16px_#21213d]
        "
            >
                <div className="flex flex-col sm:flex-row items-start gap-6">
                    {/* Avatar */}
                    <div
                        className="
              w-24 h-24 rounded-2xl flex-shrink-0
              bg-gradient-to-br from-emerald-400 to-emerald-600
              flex items-center justify-center text-white font-bold text-3xl
              shadow-lg
            "
                    >
                        {contact.avatar_url ? (
                            <img
                                src={contact.avatar_url}
                                alt=""
                                className="w-full h-full object-cover rounded-2xl"
                            />
                        ) : (
                            contact.name?.[0]?.toUpperCase() || contact.phone_number[0]
                        )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 w-full">
                        {isEditing ? (
                            <div className="space-y-4">
                                <div
                                    className="
                    rounded-xl p-1
                    bg-[#e0e5ec] dark:bg-[#1a1a2e]
                    shadow-[inset_6px_6px_12px_#bec3c9,inset_-6px_-6px_12px_#ffffff]
                    dark:shadow-[inset_6px_6px_12px_#13131f,inset_-6px_-6px_12px_#21213d]
                  "
                                >
                                    <input
                                        type="text"
                                        placeholder="Nome do contato"
                                        value={editData.name}
                                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                                        className="
                      w-full px-4 py-3 bg-transparent
                      text-gray-700 dark:text-gray-100 text-xl font-semibold
                      placeholder:text-gray-400
                      focus:outline-none
                    "
                                    />
                                </div>
                                <div
                                    className="
                    rounded-xl p-1
                    bg-[#e0e5ec] dark:bg-[#1a1a2e]
                    shadow-[inset_6px_6px_12px_#bec3c9,inset_-6px_-6px_12px_#ffffff]
                    dark:shadow-[inset_6px_6px_12px_#13131f,inset_-6px_-6px_12px_#21213d]
                  "
                                >
                                    <textarea
                                        placeholder="Notas sobre o contato..."
                                        value={editData.notes}
                                        onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                                        rows={3}
                                        className="
                      w-full px-4 py-3 bg-transparent resize-none
                      text-gray-700 dark:text-gray-100
                      placeholder:text-gray-400
                      focus:outline-none
                    "
                                    />
                                </div>
                            </div>
                        ) : (
                            <>
                                <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-100 mb-2">
                                    {contact.name || 'Sem nome'}
                                </h2>
                                <p className="text-gray-500 dark:text-gray-400 flex items-center gap-2 mb-4">
                                    <Phone className="h-4 w-4" />
                                    {contact.phone_number}
                                </p>
                                {contact.notes && (
                                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                                        {contact.notes}
                                    </p>
                                )}
                                <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
                                    <span className="flex items-center gap-1">
                                        <Calendar className="h-4 w-4" />
                                        Criado: {formatDate(contact.created_at)}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Clock className="h-4 w-4" />
                                        Atualizado: {formatDate(contact.updated_at)}
                                    </span>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 self-start">
                        {isEditing ? (
                            <>
                                <button
                                    onClick={() => setIsEditing(false)}
                                    className="
                    p-3 rounded-xl
                    bg-[#e0e5ec] dark:bg-[#1a1a2e]
                    shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
                    dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
                    text-gray-500 hover:text-gray-700
                    transition-all duration-200
                  "
                                >
                                    <X className="h-5 w-5" />
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="
                    p-3 rounded-xl
                    bg-gradient-to-r from-emerald-500 to-emerald-600
                    text-white
                    shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
                    dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
                    disabled:opacity-50
                    transition-all duration-200
                  "
                                >
                                    {isSaving ? (
                                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                        </svg>
                                    ) : (
                                        <Save className="h-5 w-5" />
                                    )}
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="
                    p-3 rounded-xl
                    bg-[#e0e5ec] dark:bg-[#1a1a2e]
                    shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
                    dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
                    text-gray-500 hover:text-emerald-500
                    transition-all duration-200
                  "
                                >
                                    <Edit3 className="h-5 w-5" />
                                </button>
                                <button
                                    onClick={() => setShowDeleteModal(true)}
                                    className="
                    p-3 rounded-xl
                    bg-[#e0e5ec] dark:bg-[#1a1a2e]
                    shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
                    dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
                    text-gray-500 hover:text-red-500
                    transition-all duration-200
                  "
                                >
                                    <Trash2 className="h-5 w-5" />
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Conversations */}
            <div
                className="
          p-6 rounded-2xl
          bg-[#e0e5ec] dark:bg-[#1a1a2e]
          shadow-[8px_8px_16px_#bec3c9,-8px_-8px_16px_#ffffff]
          dark:shadow-[8px_8px_16px_#13131f,-8px_-8px_16px_#21213d]
        "
            >
                <h3 className="text-lg font-bold text-gray-700 dark:text-gray-100 mb-4 flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-emerald-500" />
                    Conversas ({conversations.length})
                </h3>

                {conversations.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                        Nenhuma conversa com este contato
                    </p>
                ) : (
                    <div className="space-y-3">
                        {conversations.map((conv) => (
                            <Link
                                key={conv.id}
                                href={`/dashboard/conversations/${conv.id}`}
                                className="
                  block p-4 rounded-xl
                  bg-[#e0e5ec] dark:bg-[#1a1a2e]
                  shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
                  dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
                  hover:shadow-[6px_6px_12px_#bec3c9,-6px_-6px_12px_#ffffff]
                  dark:hover:shadow-[6px_6px_12px_#13131f,-6px_-6px_12px_#21213d]
                  transition-all duration-200
                "
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-gray-700 dark:text-gray-100 truncate">
                                        {conv.last_message_preview || 'Sem mensagens'}
                                    </p>
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                        {new Date(conv.last_message_at).toLocaleDateString('pt-BR')}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* Delete Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div
                        className="
              w-full max-w-sm p-6 rounded-2xl text-center
              bg-[#e0e5ec] dark:bg-[#1a1a2e]
              shadow-[20px_20px_60px_#bec3c9,-20px_-20px_60px_#ffffff]
              dark:shadow-[20px_20px_60px_#13131f,-20px_-20px_60px_#21213d]
            "
                    >
                        <div
                            className="
                mx-auto w-14 h-14 rounded-xl mb-4
                bg-red-100 dark:bg-red-900/30
                flex items-center justify-center
              "
                        >
                            <Trash2 className="h-7 w-7 text-red-500" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-700 dark:text-gray-100 mb-2">
                            Excluir Contato?
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400 mb-6">
                            Esta ação não pode ser desfeita.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="
                  flex-1 py-3 rounded-xl font-medium
                  text-gray-600 dark:text-gray-300
                  bg-[#e0e5ec] dark:bg-[#1a1a2e]
                  shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
                  dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
                  transition-all duration-200
                "
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleDelete}
                                className="
                  flex-1 py-3 rounded-xl font-medium
                  bg-gradient-to-r from-red-500 to-red-600
                  text-white
                  shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
                  dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
                  transition-all duration-200
                "
                            >
                                Excluir
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}