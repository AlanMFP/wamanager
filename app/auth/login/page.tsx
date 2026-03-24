'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { MessageCircle, Mail, Lock, ArrowRight } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setIsLoading(false)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#e0e5ec] dark:bg-[#1a1a2e] p-4 transition-colors duration-300">
      {/* Card Principal com Neomorphism */}
      <div
        className="
          w-full max-w-md p-8 rounded-3xl
          bg-[#e0e5ec] dark:bg-[#1a1a2e]
          shadow-[20px_20px_60px_#bec3c9,-20px_-20px_60px_#ffffff]
          dark:shadow-[20px_20px_60px_#13131f,-20px_-20px_60px_#21213d]
          transition-all duration-300
        "
      >
        {/* Header */}
        <div className="text-center mb-8">
          {/* Logo com efeito Neomorphism */}
          <div
            className="
              mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl
              bg-[#e0e5ec] dark:bg-[#1a1a2e]
              shadow-[8px_8px_16px_#bec3c9,-8px_-8px_16px_#ffffff]
              dark:shadow-[8px_8px_16px_#13131f,-8px_-8px_16px_#21213d]
              transition-all duration-300
            "
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-linear-to-br from-emerald-400 to-emerald-600 shadow-lg">
              <MessageCircle className="h-7 w-7 text-white" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-700 dark:text-gray-100 mb-2">
            WhatsApp Manager
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Entre na sua conta para gerenciar suas conversas
          </p>
        </div>

        {/* Formulário */}
        <form onSubmit={handleLogin} className="space-y-6">
          {/* Campo Email */}
          <div className="space-y-2">
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-600 dark:text-gray-300 ml-4"
            >
              E-mail
            </label>
            <div
              className="
                relative rounded-2xl p-1
                bg-[#e0e5ec] dark:bg-[#1a1a2e]
                shadow-[inset_8px_8px_16px_#bec3c9,inset_-8px_-8px_16px_#ffffff]
                dark:shadow-[inset_8px_8px_16px_#13131f,inset_-8px_-8px_16px_#21213d]
                transition-all duration-300
                focus-within:shadow-[inset_4px_4px_8px_#bec3c9,inset_-4px_-4px_8px_#ffffff]
                dark:focus-within:shadow-[inset_4px_4px_8px_#13131f,inset_-4px_-4px_8px_#21213d]
              "
            >
              <div className="flex items-center">
                <Mail className="ml-4 h-5 w-5 text-gray-400" />
                <input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                  className="
                    w-full px-4 py-4 bg-transparent
                    text-gray-700 dark:text-gray-100
                    placeholder:text-gray-400 dark:placeholder:text-gray-500
                    focus:outline-none
                    disabled:opacity-50 disabled:cursor-not-allowed
                  "
                />
              </div>
            </div>
          </div>

          {/* Campo Senha */}
          <div className="space-y-2">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-600 dark:text-gray-300 ml-4"
            >
              Senha
            </label>
            <div
              className="
                relative rounded-2xl p-1
                bg-[#e0e5ec] dark:bg-[#1a1a2e]
                shadow-[inset_8px_8px_16px_#bec3c9,inset_-8px_-8px_16px_#ffffff]
                dark:shadow-[inset_8px_8px_16px_#13131f,inset_-8px_-8px_16px_#21213d]
                transition-all duration-300
                focus-within:shadow-[inset_4px_4px_8px_#bec3c9,inset_-4px_-4px_8px_#ffffff]
                dark:focus-within:shadow-[inset_4px_4px_8px_#13131f,inset_-4px_-4px_8px_#21213d]
              "
            >
              <div className="flex items-center">
                <Lock className="ml-4 h-5 w-5 text-gray-400" />
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  className="
                    w-full px-4 py-4 bg-transparent
                    text-gray-700 dark:text-gray-100
                    placeholder:text-gray-400 dark:placeholder:text-gray-500
                    focus:outline-none
                    disabled:opacity-50 disabled:cursor-not-allowed
                  "
                />
              </div>
            </div>
          </div>

          {/* Mensagem de Erro */}
          {error && (
            <div
              className="
                p-4 rounded-xl text-sm text-red-600 dark:text-red-400
                bg-red-50 dark:bg-red-900/20
                shadow-[inset_4px_4px_8px_#d4d9df,inset_-4px_-4px_8px_#ffffff]
                dark:shadow-[inset_4px_4px_8px_#13131f,inset_-4px_-4px_8px_#21213d]
              "
            >
              {error}
            </div>
          )}

          {/* Botão Submit com Neomorphism */}
          <button
            type="submit"
            disabled={isLoading}
            className="
              group w-full py-4 px-6 rounded-2xl
              bg-linear-to-r from-emerald-500 to-emerald-600
              text-white font-semibold
              shadow-[6px_6px_12px_#bec3c9,-6px_-6px_12px_#ffffff]
              dark:shadow-[6px_6px_12px_#13131f,-6px_-6px_12px_#21213d]
              hover:shadow-[4px_4px_8px_#bec3c9,-4px_-4px_8px_#ffffff]
              dark:hover:shadow-[4px_4px_8px_#13131f,-4px_-4px_8px_#21213d]
              active:shadow-[inset_4px_4px_8px_rgba(0,0,0,0.2)]
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200
              flex items-center justify-center gap-2
            "
          >
            {isLoading ? (
              <>
                <svg
                  className="animate-spin h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <span>Entrando...</span>
              </>
            ) : (
              <>
                <span>Entrar</span>
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>

          {/* Link para Cadastro */}
          <p className="text-center text-sm text-gray-500 dark:text-gray-400 pt-4">
            Não tem uma conta?{' '}
            <Link
              href="/auth/sign-up"
              className="
                text-emerald-600 dark:text-emerald-400 font-semibold
                hover:text-emerald-700 dark:hover:text-emerald-300
                transition-colors
              "
            >
              Criar conta
            </Link>
          </p>
        </form>

        {/* Decoração sutil */}
        <div className="flex justify-center gap-2 mt-8">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={`
                h-2 rounded-full transition-all duration-300
                bg-[#e0e5ec] dark:bg-[#1a1a2e]
                shadow-[3px_3px_6px_#bec3c9,-3px_-3px_6px_#ffffff]
                dark:shadow-[3px_3px_6px_#13131f,-3px_-3px_6px_#21213d]
                ${i === 0 ? 'w-8 bg-linear-to-r from-emerald-400 to-emerald-500 shadow-none' : 'w-2'}
              `}
            />
          ))}
        </div>
      </div>
    </div>
  )
}