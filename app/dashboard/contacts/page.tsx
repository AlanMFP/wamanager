'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Search, Plus, Users, Phone, MessageSquare, MoreVertical } from 'lucide-react'
import type { Contact } from '@/lib/types'

export default function ContactsPage() {
    const [contacts, setContacts] = useState<Contact[]>([])
    const [filteredContacts, setFilteredContacts] = useState<Contact[]>([])
    const [searchQuery, setSearchQuery] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [newContact, setNewContact] = useState({ name: '', phone_number: '', notes: '' })
    const [isSaving, setIsSaving] = useState(false)
    const supabase = createClient()

    useEffect(() => {
        loadContacts()
    }, [])

    useEffect(() => {
        if (searchQuery) {
            setFilteredContacts(
                contacts.filter(c =>
                    c.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    c.phone_number.includes(searchQuery)
                )
            )
        } else {
            setFilteredContacts(contacts)
        }
    }, [contacts, searchQuery])

    const loadContacts = async () => {
        const { data } = await supabase
            .from('contacts')
            .select('*')
            .order('name', { ascending: true })

        if (data) {
            setContacts(data)
        }
        setIsLoading(false)
    }

    const handleCreateContact = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSaving(true)

        const { error } = await supabase.from('contacts').insert({
            name: newContact.name || null,
            phone_number: newContact.phone_number,
            notes: newContact.notes || null
        })

        if (!error) {
            setShowModal(false)
            setNewContact({ name: '', phone_number: '', notes: '' })
            loadContacts()
        }
        setIsSaving(false)
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-700 dark:text-gray-100">Contatos</h1>
                    <p className="text-gray-500 dark:text-gray-400">Gerencie seus contatos do WhatsApp</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="
            flex items-center gap-2 px-4 py-2 rounded-xl
            bg-gradient-to-r from-emerald-500 to-emerald-600
            text-white font-medium
            shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
            dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
            hover:from-emerald-600 hover:to-emerald-700
            transition-all duration-200
          "
                >
                    <Plus className="h-5 w-5" />
                    Novo Contato
                </button>
            </div>

            {/* Search */}
            <div
                className="
          rounded-xl p-1
          bg-[#e0e5ec] dark:bg-[#1a1a2e]
          shadow-[inset_6px_6px_12px_#bec3c9,inset_-6px_-6px_12px_#ffffff]
          dark:shadow-[inset_6px_6px_12px_#13131f,inset_-6px_-6px_12px_#21213d]
        "
            >
                <div className="flex items-center">
                    <Search className="ml-4 h-5 w-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar por nome ou telefone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="
              w-full px-4 py-3 bg-transparent
              text-gray-700 dark:text-gray-100
              placeholder:text-gray-400 dark:placeholder:text-gray-500
              focus:outline-none
            "
                    />
                </div>
            </div>

            {/* Contacts Grid */}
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
            ) : filteredContacts.length === 0 ? (
                <div
                    className="
            text-center py-12 rounded-2xl
            bg-[#e0e5ec] dark:bg-[#1a1a2e]
            shadow-[8px_8px_16px_#bec3c9,-8px_-8px_16px_#ffffff]
            dark:shadow-[8px_8px_16px_#13131f,-8px_-8px_16px_#21213d]
          "
                >
                    <div
                        className="
              mx-auto w-16 h-16 rounded-2xl mb-4
              bg-[#e0e5ec] dark:bg-[#1a1a2e]
              shadow-[inset_4px_4px_8px_#bec3c9,inset_-4px_-4px_8px_#ffffff]
              dark:shadow-[inset_4px_4px_8px_#13131f,inset_-4px_-4px_8px_#21213d]
              flex items-center justify-center
            "
                    >
                        <Users className="h-8 w-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500 dark:text-gray-400">
                        {searchQuery ? 'Nenhum contato encontrado' : 'Nenhum contato ainda'}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredContacts.map((contact) => (
                        <Link
                            key={contact.id}
                            href={`/dashboard/contacts/${contact.id}`}
                            className="
                p-6 rounded-2xl
                bg-[#e0e5ec] dark:bg-[#1a1a2e]
                shadow-[8px_8px_16px_#bec3c9,-8px_-8px_16px_#ffffff]
                dark:shadow-[8px_8px_16px_#13131f,-8px_-8px_16px_#21213d]
                hover:shadow-[12px_12px_24px_#bec3c9,-12px_-12px_24px_#ffffff]
                dark:hover:shadow-[12px_12px_24px_#13131f,-12px_-12px_24px_#21213d]
                transition-all duration-200
              "
                        >
                            <div className="flex items-start gap-4">
                                <div
                                    className="
                    w-14 h-14 rounded-xl flex-shrink-0
                    bg-gradient-to-br from-emerald-400 to-emerald-600
                    flex items-center justify-center text-white font-bold text-lg
                    shadow-md
                  "
                                >
                                    {contact.avatar_url ? (
                                        <img
                                            src={contact.avatar_url}
                                            alt=""
                                            className="w-full h-full object-cover rounded-xl"
                                        />
                                    ) : (
                                        contact.name?.[0]?.toUpperCase() || contact.phone_number[0]
                                    )}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-gray-700 dark:text-gray-100 truncate">
                                        {contact.name || 'Sem nome'}
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                        <Phone className="h-3 w-3" />
                                        {contact.phone_number}
                                    </p>
                                    {contact.notes && (
                                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 truncate">
                                            {contact.notes}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200/50 dark:border-gray-700/50">
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    Criado em {formatDate(contact.created_at)}
                                </span>
                                <MessageSquare className="h-4 w-4 text-gray-400" />
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {/* Create Contact Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div
                        className="
              w-full max-w-md p-6 rounded-2xl
              bg-[#e0e5ec] dark:bg-[#1a1a2e]
              shadow-[20px_20px_60px_#bec3c9,-20px_-20px_60px_#ffffff]
              dark:shadow-[20px_20px_60px_#13131f,-20px_-20px_60px_#21213d]
            "
                    >
                        <h2 className="text-xl font-bold text-gray-700 dark:text-gray-100 mb-6">
                            Novo Contato
                        </h2>

                        <form onSubmit={handleCreateContact} className="space-y-4">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 ml-2">
                                    Telefone *
                                </label>
                                <div
                                    className="
                    rounded-xl p-1
                    bg-[#e0e5ec] dark:bg-[#1a1a2e]
                    shadow-[inset_6px_6px_12px_#bec3c9,inset_-6px_-6px_12px_#ffffff]
                    dark:shadow-[inset_6px_6px_12px_#13131f,inset_-6px_-6px_12px_#21213d]
                  "
                                >
                                    <input
                                        type="tel"
                                        placeholder="+55 11 99999-9999"
                                        value={newContact.phone_number}
                                        onChange={(e) => setNewContact({ ...newContact, phone_number: e.target.value })}
                                        required
                                        className="
                      w-full px-4 py-3 bg-transparent
                      text-gray-700 dark:text-gray-100
                      placeholder:text-gray-400
                      focus:outline-none
                    "
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 ml-2">
                                    Nome
                                </label>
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
                                        value={newContact.name}
                                        onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                                        className="
                      w-full px-4 py-3 bg-transparent
                      text-gray-700 dark:text-gray-100
                      placeholder:text-gray-400
                      focus:outline-none
                    "
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 ml-2">
                                    Notas
                                </label>
                                <div
                                    className="
                    rounded-xl p-1
                    bg-[#e0e5ec] dark:bg-[#1a1a2e]
                    shadow-[inset_6px_6px_12px_#bec3c9,inset_-6px_-6px_12px_#ffffff]
                    dark:shadow-[inset_6px_6px_12px_#13131f,inset_-6px_-6px_12px_#21213d]
                  "
                                >
                                    <textarea
                                        placeholder="Anotações sobre o contato..."
                                        value={newContact.notes}
                                        onChange={(e) => setNewContact({ ...newContact, notes: e.target.value })}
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

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="
                    flex-1 py-3 rounded-xl font-medium
                    text-gray-600 dark:text-gray-300
                    bg-[#e0e5ec] dark:bg-[#1a1a2e]
                    shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
                    dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
                    hover:shadow-[2px_2px_4px_#bec3c9,-2px_-2px_4px_#ffffff]
                    dark:hover:shadow-[2px_2px_4px_#13131f,-2px_-2px_4px_#21213d]
                    transition-all duration-200
                  "
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving || !newContact.phone_number}
                                    className="
                    flex-1 py-3 rounded-xl font-medium
                    bg-gradient-to-r from-emerald-500 to-emerald-600
                    text-white
                    shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
                    dark:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
                    disabled:opacity-50 disabled:cursor-not-allowed
                    hover:from-emerald-600 hover:to-emerald-700
                    transition-all duration-200
                  "
                                >
                                    {isSaving ? 'Salvando...' : 'Salvar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}