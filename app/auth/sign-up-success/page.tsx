'use client'

import Link from 'next/link'
import { MessageCircle, Mail, ArrowRight } from 'lucide-react'

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#e0e5ec] dark:bg-[#1a1a2e] p-4 transition-colors duration-300">
      
      {/* Card Principal Neomorphism */}
      <div
        className="
          w-full max-w-md p-8 rounded-3xl
          bg-[#e0e5ec] dark:bg-[#1a1a2e]
          shadow-[20px_20px_60px_#bec3c9,-20px_-20px_60px_#ffffff]
          dark:shadow-[20px_20px_60px_#13131f,-20px_-20px_60px_#21213d]
          transition-all duration-300
          text-center
        "
      >
        {/* Header */}
        <div className="mb-8">
          {/* Logo */}
          <div
            className="
              mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl
              bg-[#e0e5ec] dark:bg-[#1a1a2e]
              shadow-[8px_8px_16px_#bec3c9,-8px_-8px_16px_#ffffff]
              dark:shadow-[8px_8px_16px_#13131f,-8px_-8px_16px_#21213d]
            "
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-linear-to-br from-emerald-400 to-emerald-600 shadow-lg">
              <MessageCircle className="h-7 w-7 text-white" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-700 dark:text-gray-100 mb-2">
            Verifique seu e-mail
          </h1>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            Enviamos um link de confirmação para você
          </p>
        </div>

        {/* Ícone central */}
        <div
          className="
            mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl
            bg-[#e0e5ec] dark:bg-[#1a1a2e]
            shadow-[inset_8px_8px_16px_#bec3c9,inset_-8px_-8px_16px_#ffffff]
            dark:shadow-[inset_8px_8px_16px_#13131f,inset_-8px_-8px_16px_#21213d]
          "
        >
          <Mail className="h-8 w-8 text-gray-400" />
        </div>

        {/* Texto */}
        <p className="text-gray-600 dark:text-gray-300 mb-8">
          Clique no link enviado para o seu e-mail para ativar sua conta e começar a usar o WhatsApp Manager.
        </p>

        {/* Botão */}
        <Link
          href="/auth/login"
          className="
            group w-full py-4 px-6 rounded-2xl
            bg-linear-to-r from-emerald-500 to-emerald-600
            text-white font-semibold
            shadow-[6px_6px_12px_#bec3c9,-6px_-6px_12px_#ffffff]
            dark:shadow-[6px_6px_12px_#13131f,-6px_-6px_#21213d]
            hover:shadow-[4px_4px_8px_#bec3c9,-4px_-4px_#ffffff]
            dark:hover:shadow-[4px_4px_8px_#13131f,-4px_-4px_#21213d]
            active:shadow-[inset_4px_4px_8px_rgba(0,0,0,0.2)]
            transition-all duration-200
            flex items-center justify-center gap-2
          "
        >
          <span>Voltar para o login</span>
          <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
        </Link>

        {/* Footer decorativo */}
        <div className="flex justify-center gap-2 mt-8">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={`
                h-2 rounded-full transition-all duration-300
                bg-[#e0e5ec] dark:bg-[#1a1a2e]
                shadow-[3px_3px_6px_#bec3c9,-3px_-3px_6px_#ffffff]
                dark:shadow-[3px_3px_6px_#13131f,-3px_-3px_6px_#21213d]
                ${i === 1 ? 'w-8 bg-linear-to-r from-emerald-400 to-emerald-500 shadow-none' : 'w-2'}
              `}
            />
          ))}
        </div>
      </div>
    </div>
  )
}